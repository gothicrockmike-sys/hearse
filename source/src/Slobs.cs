// Puts the overlay into Streamlabs Desktop for you, through the local pipe Streamlabs keeps open for programs on the same PC.
using System;using System.Collections.Generic;using System.IO;using System.IO.Pipes;using System.Linq;using System.Text;using System.Text.RegularExpressions;using System.Threading;using System.Threading.Tasks;
namespace Paceline { using Map=Dictionary<string,object>;
 public static class Slobs {
  class Talk:IDisposable { readonly Stream p; readonly List<byte> left=new List<byte>(); int n;
   public Talk(){ var t=Environment.GetEnvironmentVariable("PACELINE_SLOBS"); if(t!=null){ var c=new System.Net.Sockets.TcpClient("127.0.0.1",int.Parse(t)); p=c.GetStream(); return; } var x=new NamedPipeClientStream(".","slobs",PipeDirection.InOut,PipeOptions.Asynchronous); try{ x.Connect(700); }catch(Exception e){ x.Dispose(); if(e is TimeoutException||e is IOException) throw new Exception("Open Streamlabs Desktop first."); if(e is UnauthorizedAccessException) throw new Exception("Streamlabs is running as administrator, so Paceline can't reach it. Restart Streamlabs normally."); throw; } p=x; }
   public object Ask(string res,string method,params object[] args){ int id=++n; var b=Encoding.UTF8.GetBytes(J.Str(new Map{{"jsonrpc","2.0"},{"id",id},{"method",method},{"params",new Map{{"resource",res},{"args",args}}}})+"\n"); var end=DateTime.UtcNow.AddSeconds(8); p.Write(b,0,b.Length); p.Flush();
    while(true){ var m=J.Parse(Line(end)) as Map; object v; if(m==null||!m.TryGetValue("id",out v)||v==null||Convert.ToString(v)!=id.ToString()) continue; object er; if(m.TryGetValue("error",out er)&&er!=null){ var em=er as Map; Log.Write("streamlabs: "+method+": "+J.Str(er)); throw new Exception("Streamlabs said no: "+(em==null?"unknown":em.S("message"))); } object r; m.TryGetValue("result",out r); return r; } }
   string Line(DateTime end){ var buf=new byte[65536]; while(true){ int i=left.IndexOf(10); if(i>=0){ var s=Encoding.UTF8.GetString(left.GetRange(0,i).ToArray()); left.RemoveRange(0,i+1); return s; } if(left.Count>64<<20) throw new Exception("Streamlabs sent too much."); var t=p.ReadAsync(buf,0,buf.Length); int ms=(int)(end-DateTime.UtcNow).TotalMilliseconds; if(ms<=0||!t.Wait(ms)) throw new Exception("Streamlabs did not answer. Try again."); if(t.Result<=0) throw new Exception("Streamlabs closed the connection."); for(int k=0;k<t.Result;k++) left.Add(buf[k]); } }
   public void Dispose(){ p.Dispose(); } }
  static string Id(string s){ if(!Regex.IsMatch(s??"",@"^[\w\-]{1,80}$")) throw new Exception("Bad request."); return s; }
  public static Map Scenes(){ using(var t=new Talk()){ var l=(t.Ask("ScenesService","getScenes") as object[]??new object[0]).Select(x=>x as Map).Where(x=>x!=null&&x.S("id")!=null).Select(x=>(object)new Map{{"id",x.S("id")},{"name",x.S("name")}}).ToArray(); var a=t.Ask("ScenesService","activeScene") as Map; return new Map{{"scenes",l},{"active",a==null?null:a.S("id")}}; } }
  // The same overlay is one source, however many scenes it is in.
  public static Map Add(string scene,string name,string file,int w,int h){ var res="Scene[\""+Id(scene)+"\"]"; using(var t=new Talk()){
   var here=(t.Ask(res,"getItems") as object[]??new object[0]).Select(x=>x as Map).Where(x=>x!=null).ToList(); if(here.Any(x=>x.S("name")==name)) return new Map{{"had",true}};
   var old=(t.Ask("SourcesService","getSources") as object[]??new object[0]).Select(x=>x as Map).FirstOrDefault(x=>x!=null&&x.S("name")==name&&x.S("type")=="browser_source"); var src=old==null?null:old.S("sourceId")??old.S("id");
   if(src!=null) t.Ask(res,"addSource",src); else t.Ask(res,"createAndAddSource",name,"browser_source",new Map{{"is_local_file",true},{"local_file",file},{"width",w},{"height",h},{"shutdown",false}});
   if(!(t.Ask(res,"getItems") as object[]??new object[0]).Any(x=>x is Map&&((Map)x).S("name")==name)) throw new Exception("Streamlabs did not add it. Use the file button instead."); return new Map{{"had",false}}; } }
 }
}
