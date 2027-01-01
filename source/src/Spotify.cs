// Spotify, through Spicetify. A small extension inside Spotify says what is playing and takes play, pause and skip.
// It has its own key: it can do nothing else here, and Paceline never sees your Spotify account.
using System;using System.Collections.Generic;using System.Diagnostics;using System.IO;using System.Linq;using System.Text;using System.Text.RegularExpressions;using System.Threading;
namespace Paceline { using Map=Dictionary<string,object>;
 public class Spotify { readonly App app; public volatile bool Busy; public string Note=""; public Map Now; readonly object gate=new object();
  public Spotify(App a){ app=a; }
  static string Roam{ get{ return Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData),"spicetify"); } }
  static string Ext{ get{ return Path.Combine(Roam,"Extensions","paceline.js"); } }
  static string Exe(){ var home=Environment.GetFolderPath(Environment.SpecialFolder.UserProfile); var l=new List<string>{Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"spicetify"),Path.Combine(home,"spicetify-cli"),Path.Combine(home,".spicetify")}; l.AddRange((Environment.GetEnvironmentVariable("PATH")??"").Split(';').Where(x=>x.IndexOfAny(Path.GetInvalidPathChars())<0&&x.Trim()!="")); foreach(var d in l) try{ var f=Path.Combine(d.Trim(),"spicetify.exe"); if(File.Exists(f)) return f; }catch(ArgumentException){} return null; }
  static bool Listed(){ try{ var f=Path.Combine(Roam,"config-xpui.ini"); return File.Exists(f)&&Regex.IsMatch(File.ReadAllText(f),@"(?m)^\s*extensions\s*=.*\bpaceline\.js\b"); }catch(IOException){ return false; } }
  public bool Linked{ get{ lock(app.W.Clients) return app.W.Clients.Any(c=>c.Spotify&&!c.Dead); } }
  public Map Status(){ return new Map{{"op","spot"},{"linked",Linked},{"found",Exe()!=null},{"added",Listed()&&File.Exists(Ext)},{"busy",Busy},{"note",Note}}; }
  public void Tell(){ app.Tell(Status()); }
  // Only plain facts about the song are passed on, cut to a sane length.
  public void Heard(string t){ var d=J.Parse(t) as Map; if(d==null) return; if(d.S("op")=="diag"){ var w=Regex.Replace(d.S("v")??"",@"[^\w= ]",""); Log.Write("spotify: "+(w.Length>200?w.Substring(0,200):w)); return; } if(d.S("op")!="now") return; var v=d.O("v"); Map m=null; if(v!=null&&!v.B("ad")){ Func<string,string> s=k=>{ var x=v.S(k)??""; return x.Length>200?x.Substring(0,200):x; }; var cover=s("cover"); if(!Regex.IsMatch(cover,@"^https://[a-z0-9-]+\.(scdn\.co|spotifycdn\.com)/[\w/.-]+$")) cover=""; m=new Map{{"title",s("title")},{"artist",s("artist")},{"album",s("album")},{"cover",cover},{"dur",Math.Max(0,v.D("dur"))},{"pos",Math.Max(0,v.D("pos"))},{"playing",v.B("playing")},{"heart",v.B("heart")}}; } Set(m); }
  void Set(Map m){ lock(gate) Now=m; app.W.Broadcast(J.Str(Msg())); }
  public Map Msg(){ return new Map{{"op","music"},{"v",Now}}; }
  public void Gone(){ if(!Linked) Set(null); Tell(); }
  public void Do(string a){ Client[] l; lock(app.W.Clients) l=app.W.Clients.Where(c=>c.Spotify&&!c.Dead).ToArray(); foreach(var c in l) c.Send(J.Str(new Map{{"op",a}})); if(l.Length==0) app.Notice("Spotify is not connected to Paceline."); }
  public void Link(bool add){ if(Busy) return; var exe=Exe(); if(exe==null) throw new Exception("Spicetify was not found on this PC."); Busy=true; Note=add?"Adding Paceline to Spotify. Spotify will close and open again.":"Taking Paceline out of Spotify."; Tell();
   ThreadPool.QueueUserWorkItem(_=>{ try{ if(add){ Directory.CreateDirectory(Path.GetDirectoryName(Ext)); File.WriteAllText(Ext,File.ReadAllText(Path.Combine(Program.Home,"ui","spicetify","paceline.js")).Replace("%PORT%",app.W.Port.ToString()).Replace("%KEY%",app.SpotKey),new UTF8Encoding(false)); }
     string o; if(add!=Listed()){ Run(exe,"config extensions paceline.js"+(add?"":"-"),30000,out o); if(add!=Listed()) throw new Exception("Spicetify did not take the change: "+Last(o)); }
     int code=Run(exe,"apply",180000,out o); if(code!=0||o.Contains("backup apply")){ var again=o.Contains("restore backup apply")?"restore backup apply":o.Contains("backup apply")&&!o.Contains("cannot be backed up")?"backup apply":null; if(again!=null) code=Run(exe,again,300000,out o); if(code!=0||again==null) throw new Exception("Spicetify could not finish: "+Last(o)); }
     if(!add) try{ File.Delete(Ext); }catch(IOException){} Note=add?"Done. Press play in Spotify and the song shows up here.":"Paceline is out of Spotify."; }
    catch(Exception e){ Log.Write("spicetify: "+e); Note=e.Message; } Busy=false; Tell(); }); }
  static string Last(string o){ var l=o.Split('\n').Select(x=>x.Trim()).Where(x=>x!="").ToArray(); var s=string.Join(" ",l.Skip(Math.Max(0,l.Length-3))); return s==""?"it gave no reason.":s.Length>300?s.Substring(0,300):s; }
  // Spicetify starts Spotify again itself, and Spotify would keep the output open, so this waits for the program and not for the output to end.
  static int Run(string exe,string args,int ms,out string text){ var sb=new StringBuilder(); using(var p=new Process{StartInfo=new ProcessStartInfo(exe,args){UseShellExecute=false,CreateNoWindow=true,RedirectStandardOutput=true,RedirectStandardError=true,RedirectStandardInput=true,StandardOutputEncoding=Encoding.UTF8,StandardErrorEncoding=Encoding.UTF8}}){ DataReceivedEventHandler h=(s,e)=>{ if(e.Data!=null) lock(sb) sb.AppendLine(Regex.Replace(e.Data,@"\x1b\[[0-9;?]*[A-Za-z]","")); }; p.OutputDataReceived+=h; p.ErrorDataReceived+=h; p.Start(); p.StandardInput.Close(); p.BeginOutputReadLine(); p.BeginErrorReadLine(); if(!p.WaitForExit(ms)){ try{ p.Kill(); }catch(InvalidOperationException){} throw new Exception("Spicetify took too long and was stopped."); } Thread.Sleep(300); lock(sb) text=sb.ToString(); Log.Write("spicetify "+args+" -> "+p.ExitCode+" "+Last(text)); return p.ExitCode; } }
 }
}
