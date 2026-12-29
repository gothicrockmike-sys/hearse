// Local web server. Only this computer can reach it. The app windows and the stream sources are pages it serves.
using System;using System.Collections.Generic;using System.Globalization;using System.IO;using System.Net;using System.Net.Sockets;using System.Security.Cryptography;using System.Text;using System.Threading;
namespace Hearse {
 public class Req { public string Method, Path, Query=""; public Dictionary<string,string> H=new Dictionary<string,string>(StringComparer.OrdinalIgnoreCase); public byte[] Body;
  public string Q(string k){ foreach(var p in Query.Split('&')){ int i=p.IndexOf('='); if(i>0&&p.Substring(0,i)==k) return Uri.UnescapeDataString(p.Substring(i+1).Replace("+"," ")); } return null; } }
 public class Client { public bool Trusted, Spotify; public NetworkStream S; readonly object gate=new object(); readonly Queue<byte[]> q=new Queue<byte[]>(); readonly AutoResetEvent wake=new AutoResetEvent(false); public volatile bool Dead;
  public void Send(string t){ var b=Encoding.UTF8.GetBytes(t); byte[] f; int n=b.Length;
   if(n<126){ f=new byte[2+n]; f[1]=(byte)n; Buffer.BlockCopy(b,0,f,2,n); }
   else if(n<65536){ f=new byte[4+n]; f[1]=126; f[2]=(byte)(n>>8); f[3]=(byte)n; Buffer.BlockCopy(b,0,f,4,n); }
   else { f=new byte[10+n]; f[1]=127; for(int i=0;i<4;i++) f[6+i]=(byte)(n>>(24-8*i)); Buffer.BlockCopy(b,0,f,10,n); }
   f[0]=0x81; Push(f); }
  public void Push(byte[] f){ lock(gate){ if(Dead) return; if(q.Count>400){ Close(); return; } q.Enqueue(f); } wake.Set(); }
  public void Pump(){ try{ while(!Dead){ wake.WaitOne(15000); while(true){ byte[] f; lock(gate){ if(q.Count==0) break; f=q.Dequeue(); } S.Write(f,0,f.Length); } if(!Dead) S.Write(new byte[]{0x89,0},0,2); } }catch{ Close(); } }
  public void Close(){ Dead=true; try{ S.Close(); }catch{} wake.Set(); } }
 public class Server {
  public int Port; public string Token; readonly string ui, assets; TcpListener L; public readonly List<Client> Clients=new List<Client>();
  public Func<Client,string,Dictionary<string,object>,object> OnCall; public Action<Client> OnJoin; public Func<string,string> MediaPath; public Func<Req,Tuple<string,byte[]>> Dynamic; public Func<string> SpotKey; public Action<string> OnSpotify; public Action<bool> SpotifyLink;
  public Server(string ui,string assets){ this.ui=System.IO.Path.GetFullPath(ui); this.assets=System.IO.Path.GetFullPath(assets); }
  public void Start(int want){ Exception last=null; for(int k=0;k<32;k++){ int p=k<12?want:want+k-11; if(k>0&&k<12) Thread.Sleep(250); try{ L=new TcpListener(IPAddress.Loopback,p); if(Environment.OSVersion.Platform==PlatformID.Unix) L.Server.SetSocketOption(SocketOptionLevel.Socket,SocketOptionName.ReuseAddress,true); L.Start(64); Port=p; break; }catch(Exception e){ last=e; L=null; } }
   if(L==null) throw new Exception("No free port near "+want+": "+last.Message);
   var t=new Thread(()=>{ while(true){ TcpClient c; try{ c=L.AcceptTcpClient(); }catch{ return; } c.NoDelay=true; var th=new Thread(()=>{ try{ Serve(c); }catch(Exception e){ if(!(e is IOException)&&!(e is ObjectDisposedException)&&!(e is SocketException)) Log.Write("server: "+e); } finally{ try{ c.Close(); }catch{} } }){IsBackground=true}; th.Start(); } }){IsBackground=true,Name="accept"}; t.Start(); }
  public void Broadcast(string s,bool trustedOnly=false){ Client[] a; lock(Clients) a=Clients.ToArray(); foreach(var c in a) if(!c.Spotify&&(c.Trusted||!trustedOnly)) c.Send(s); }
  // The same news in two versions: one for the app, one for pages that only watch.
  public void Split(string full,Func<string> open){ Client[] a; lock(Clients) a=Clients.ToArray(); string o=null; foreach(var c in a) if(!c.Spotify) c.Send(c.Trusted?full:o??(o=open())); }
  static string Line(Stream s){ var b=new List<byte>(64); int c; while((c=s.ReadByte())>=0){ if(c=='\n') break; if(c!='\r') b.Add((byte)c); if(b.Count>16384) throw new IOException("line too long"); } if(c<0&&b.Count==0) return null; return Encoding.UTF8.GetString(b.ToArray()); }
  static byte[] ReadN(Stream s,int n){ var b=new byte[n]; int o=0; while(o<n){ int r=s.Read(b,o,n-o); if(r<=0) throw new IOException("closed"); o+=r; } return b; }
  bool Local(string h){ if(h==null) return false; h=h.ToLowerInvariant(); return h=="localhost:"+Port||h=="127.0.0.1:"+Port; }
  static bool Same(string a,string b){ if(a==null||b==null||a.Length!=b.Length) return false; int d=0; for(int i=0;i<a.Length;i++) d|=a[i]^b[i]; return d==0; }
  void Serve(TcpClient tc){ var ns=tc.GetStream(); var s=new BufferedStream(ns,8192);
   while(true){ var line=Line(s); if(string.IsNullOrEmpty(line)) return; var p=line.Split(' '); if(p.Length<3) return; var r=new Req{Method=p[0]}; int qi=p[1].IndexOf('?'); r.Path=Uri.UnescapeDataString(qi<0?p[1]:p[1].Substring(0,qi)); if(qi>=0) r.Query=p[1].Substring(qi+1);
    while(!string.IsNullOrEmpty(line=Line(s))){ int i=line.IndexOf(':'); if(i>0) r.H[line.Substring(0,i)]=line.Substring(i+1).Trim(); }
    string host,origin; r.H.TryGetValue("Host",out host); r.H.TryGetValue("Origin",out origin);
    // Another website open in a browser must never be able to drive the timer.
    // The one exception is our own extension inside Spotify, which has a key of its own and can only say what is playing.
    string sup; bool spot=r.Path=="/spotify"&&r.H.TryGetValue("Upgrade",out sup); if(spot&&Local(host)&&(origin=="https://xpui.app.spotify.com"||origin=="sp://xpui.app.spotify.com"||origin==null)&&SpotKey!=null&&Same(r.Q("k"),SpotKey())){ WebSocket(tc,ns,s,r,true); return; } if(spot){ Send(ns,"403 Forbidden","text/plain",new byte[0],null); return; }
    if(!Local(host)||(origin!=null&&origin!="null"&&!Local(origin.Replace("http://","")))){ Send(ns,"403 Forbidden","text/plain",Encoding.UTF8.GetBytes("local only"),null); return; }
    string cl; if(r.H.TryGetValue("Content-Length",out cl)){ long n; if(!long.TryParse(cl,out n)||n<0||n>64L<<20){ Send(ns,"413 Too Large","text/plain",new byte[0],null); return; } r.Body=ReadN(s,(int)n); }
    string up; if(r.Path=="/ws"&&r.H.TryGetValue("Upgrade",out up)){ WebSocket(tc,ns,s,r); return; }
    if(!Handle(ns,r)) return; } }
  bool Handle(NetworkStream ns,Req r){
   if(r.Method=="POST"){ if(!Same(r.Q("k"),Token)){ Send(ns,"403 Forbidden","text/plain",new byte[0],null); return true; } var d=Dynamic(r); if(d==null) Send(ns,"404 Not Found","text/plain",new byte[0],null); else Send(ns,"200 OK",d.Item1,d.Item2,null); return true; }
   if(r.Method!="GET"&&r.Method!="HEAD") { Send(ns,"405 No","text/plain",new byte[0],null); return true; }
   if(r.Path.StartsWith("/media/")){ var f=MediaPath(r.Path.Substring(7)); if(f==null||!File.Exists(f)){ Send(ns,"404 Not Found","text/plain",new byte[0],null); return true; } return Media(ns,r,f); }
   if(r.Path.StartsWith("/icon/")){ var d=Dynamic(r); if(d==null) Send(ns,"404 Not Found","text/plain",new byte[0],null); else Send(ns,"200 OK",d.Item1,d.Item2,"max-age=31536000"); return true; }
   string rel=r.Path=="/"?"index.html":r.Path.TrimStart('/'); if(rel=="timer"||rel=="emotes"||rel=="pb"||rel=="break"||rel=="spotify") rel="overlay.html"; string root=ui; if(rel.StartsWith("my/")){ root=assets; rel=rel.Substring(3); }
   var full=System.IO.Path.GetFullPath(System.IO.Path.Combine(root,rel.Replace('/',System.IO.Path.DirectorySeparatorChar))); if(!full.StartsWith(root+System.IO.Path.DirectorySeparatorChar,StringComparison.OrdinalIgnoreCase)||!File.Exists(full)){ Send(ns,"404 Not Found","text/plain",Encoding.UTF8.GetBytes("not found"),null); return true; }
   Send(ns,"200 OK",Mime(full),File.ReadAllBytes(full),rel.EndsWith(".woff2")?"max-age=31536000":"no-cache"); return true; }
  public static string Mime(string f){ switch(System.IO.Path.GetExtension(f).ToLowerInvariant()){ case ".html": return "text/html; charset=utf-8"; case ".js": return "text/javascript; charset=utf-8"; case ".css": return "text/css; charset=utf-8"; case ".svg": return "image/svg+xml"; case ".png": return "image/png"; case ".gif": return "image/gif"; case ".webp": return "image/webp"; case ".jpg": case ".jpeg": return "image/jpeg"; case ".woff2": return "font/woff2"; case ".mp4": case ".m4v": case ".mov": return "video/mp4"; case ".webm": return "video/webm"; case ".mkv": return "video/x-matroska"; case ".json": return "application/json"; case ".wav": return "audio/wav"; case ".mp3": return "audio/mpeg"; case ".ogg": case ".opus": return "audio/ogg"; case ".m4a": return "audio/mp4"; case ".flac": return "audio/flac"; } return "application/octet-stream"; }
  static void Send(Stream s,string st,string mime,byte[] b,string cache){ var h=Encoding.ASCII.GetBytes("HTTP/1.1 "+st+"\r\nContent-Type: "+mime+"\r\nContent-Length: "+b.Length+"\r\nCache-Control: "+(cache??"no-store")+"\r\nX-Content-Type-Options: nosniff\r\nReferrer-Policy: strict-origin-when-cross-origin\r\n\r\n"); s.Write(h,0,h.Length); s.Write(b,0,b.Length); s.Flush(); }
  bool Media(Stream s,Req r,string f){ using(var fs=new FileStream(f,FileMode.Open,FileAccess.Read,FileShare.ReadWrite|FileShare.Delete,1<<16,FileOptions.RandomAccess)){ long len=fs.Length,a=0,b=len-1; string rg; bool part=r.H.TryGetValue("Range",out rg)&&rg.StartsWith("bytes=");
    if(part){ var p=rg.Substring(6).Split(',')[0].Split('-'); long y; if(p[0]==""){ long.TryParse(p[1],out y); a=Math.Max(0,len-y); } else { long.TryParse(p[0],out a); if(p.Length>1&&long.TryParse(p[1],out y)) b=Math.Min(y,len-1); }
     if(a>=len||b<a){ var e=Encoding.ASCII.GetBytes("HTTP/1.1 416 Range Not Satisfiable\r\nContent-Range: bytes */"+len+"\r\nContent-Length: 0\r\n\r\n"); s.Write(e,0,e.Length); return true; } }
    var h=Encoding.ASCII.GetBytes("HTTP/1.1 "+(part?"206 Partial Content":"200 OK")+"\r\nContent-Type: "+Mime(f)+"\r\nAccept-Ranges: bytes\r\nContent-Length: "+(b-a+1)+(part?"\r\nContent-Range: bytes "+a+"-"+b+"/"+len:"")+"\r\nCache-Control: no-store\r\n\r\n"); s.Write(h,0,h.Length); if(r.Method=="HEAD") return true;
    fs.Position=a; long left=b-a+1; var buf=new byte[1<<18]; while(left>0){ int n=fs.Read(buf,0,(int)Math.Min(buf.Length,left)); if(n<=0) return false; s.Write(buf,0,n); left-=n; } } return true; }
  void WebSocket(TcpClient tc,NetworkStream ns,Stream s,Req r,bool spot=false){ string key; if(!r.H.TryGetValue("Sec-WebSocket-Key",out key)) return; string acc; using(var sha=SHA1.Create()) acc=Convert.ToBase64String(sha.ComputeHash(Encoding.ASCII.GetBytes(key+"258EAFA5-E914-47DA-95CA-C5AB0DC85B11")));
   var h=Encoding.ASCII.GetBytes("HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: "+acc+"\r\n\r\n"); ns.Write(h,0,h.Length);
   var c=new Client{S=ns,Trusted=!spot&&Same(r.Q("k"),Token),Spotify=spot}; var pump=new Thread(c.Pump){IsBackground=true}; pump.Start(); lock(Clients) Clients.Add(c);
   try{ if(spot) SpotifyLink(true); else OnJoin(c); var msg=new MemoryStream(); while(!c.Dead){ var a=ReadN(s,2); int op=a[0]&15; bool fin=(a[0]&128)!=0; long n=a[1]&127; if(n==126){ var e=ReadN(s,2); n=e[0]<<8|e[1]; } else if(n==127){ var e=ReadN(s,8); n=0; foreach(var x in e) n=n<<8|x; } if(n<0||n>32L<<20||msg.Length+n>32L<<20) return; var m=(a[1]&128)!=0?ReadN(s,4):new byte[4]; var b=ReadN(s,(int)n); for(int i=0;i<b.Length;i++) b[i]^=m[i&3];
     if(op==8) return; if(op==9){ if(n<126){ var pong=new byte[2+n]; pong[0]=0x8A; pong[1]=(byte)n; Buffer.BlockCopy(b,0,pong,2,(int)n); c.Push(pong);} continue; } if(op==10) continue; msg.Write(b,0,b.Length); if(!fin) continue; var t=Encoding.UTF8.GetString(msg.ToArray()); msg.SetLength(0); if(spot){ if(t.Length<20000) try{ OnSpotify(t); }catch(Exception e){ Log.Write("spotify: "+e.Message); } continue; } if(!c.Trusted) continue; Call(c,t); }
   } finally { lock(Clients) Clients.Remove(c); c.Close(); if(spot) SpotifyLink(false); } }
  void Call(Client c,string t){ object id=null; try{ var d=J.Parse(t) as Dictionary<string,object>; if(d==null) return; d.TryGetValue("id",out id); object op,args; d.TryGetValue("op",out op); d.TryGetValue("a",out args); var res=OnCall(c,op as string,args as Dictionary<string,object>??new Dictionary<string,object>()); if(id!=null) c.Send(J.Str(new Dictionary<string,object>{{"op","r"},{"id",id},{"v",res}})); }
   catch(Exception e){ var x=e is System.Reflection.TargetInvocationException&&e.InnerException!=null?e.InnerException:e; Log.Write("call: "+x); if(id!=null) c.Send(J.Str(new Dictionary<string,object>{{"op","r"},{"id",id},{"err",x.Message}})); } }
 }
 public static class J { static System.Web.Script.Serialization.JavaScriptSerializer N(){ return new System.Web.Script.Serialization.JavaScriptSerializer{MaxJsonLength=int.MaxValue,RecursionLimit=200}; } public static string Str(object o){ return N().Serialize(o); } public static object Parse(string s){ return N().DeserializeObject(s); }
  public static string S(this Dictionary<string,object> d,string k){ object v; return d!=null&&d.TryGetValue(k,out v)&&v!=null?Convert.ToString(v,CultureInfo.InvariantCulture):null; }
  public static double D(this Dictionary<string,object> d,string k,double z=0){ object v; if(d==null||!d.TryGetValue(k,out v)||v==null) return z; try{ return Convert.ToDouble(v,CultureInfo.InvariantCulture); }catch{ return z; } }
  public static bool B(this Dictionary<string,object> d,string k,bool z=false){ object v; return d!=null&&d.TryGetValue(k,out v)&&v is bool?(bool)v:z; }
  public static Dictionary<string,object> O(this Dictionary<string,object> d,string k){ object v; return d!=null&&d.TryGetValue(k,out v)?v as Dictionary<string,object>:null; }
  public static object[] A(this Dictionary<string,object> d,string k){ object v; if(d==null||!d.TryGetValue(k,out v)) return new object[0]; return v as object[]??new object[0]; } }
 public static class Log { public static string File; static readonly object g=new object(); public static void Write(string s){ lock(g){ try{ if(File!=null){ var fi=new FileInfo(File); if(fi.Exists&&fi.Length>1<<20) fi.Delete(); System.IO.File.AppendAllText(File,DateTime.Now.ToString("s")+" "+s+Environment.NewLine); } if(Environment.GetEnvironmentVariable("HEARSE_DEBUG")!=null) Console.Error.WriteLine(s); }catch{} } } }
}
