// Finds every keyboard, pedal, button box, pad, stick and MIDI device by itself, and tells them apart, using Windows Raw Input.
// It keeps no record of what you type: a press is dropped at once unless it is one of your binds, or the Inputs page is open and listening.
using System;using System.Collections.Generic;using System.IO;using System.Linq;using System.Runtime.InteropServices;using System.Text;using System.Text.RegularExpressions;using System.Windows.Forms;using Microsoft.Win32.SafeHandles;
namespace Paceline { using Map=Dictionary<string,object>;
 public class Bind { public string Act,Dev,Ctl; }
 public class Dev { public IntPtr H; public string Path,Name,Kind,Key; public int Type,Vid,Pid,Page,Usage; public IntPtr Pre; public int Len; public Hid.Value[] Vals; public HashSet<string> Down=new HashSet<string>(); public Dictionary<int,double> Rest=new Dictionary<int,double>(); }
 public class Input : NativeWindow {
  public Action<string> Act; public Action<Map> Tell; public Func<bool> Muted; public volatile bool Listen; List<Bind> binds=new List<Bind>(); readonly Dictionary<IntPtr,Dev> devs=new Dictionary<IntPtr,Dev>(); readonly HashSet<uint> usages=new HashSet<uint>(); bool mouse,wantHid; readonly Dictionary<int,IntPtr> midi=new Dictionary<int,IntPtr>(); readonly Dictionary<IntPtr,Dev> midiDev=new Dictionary<IntPtr,Dev>(); bool useMidi; byte[] buf=new byte[4096]; System.Windows.Forms.Timer soon; bool first=true;
  public void Start(){ CreateHandle(new CreateParams{Caption="Paceline input"}); soon=new System.Windows.Forms.Timer{Interval=250}; soon.Tick+=(a,b)=>{ soon.Stop(); try{ Scan(); }catch(Exception e){ Log.Write("scan: "+e); } }; Scan(); }
  public void SetBinds(IEnumerable<Bind> b,bool midiOn){ binds=b.ToList(); useMidi=midiOn; wantHid=binds.Any(x=>x.Ctl!=null&&"BCHA".IndexOf(x.Ctl[0])>=0); bool m=Listen||binds.Any(x=>x.Ctl.StartsWith("M")); if(m!=mouse){ mouse=m; Register(1,2,!m); } Midi(); }
  public void Listening(bool on){ Listen=on; SetBinds(binds,useMidi); }
  void Register(ushort page,ushort usage,bool off=false){ var r=new[]{new Win.RID{Page=page,Usage=usage,Flags=off?1u:0x2100u,Target=off?IntPtr.Zero:Handle}}; if(!Win.RegisterRawInputDevices(r,1,Marshal.SizeOf(typeof(Win.RID)))) Log.Write("register "+page+"/"+usage+" failed "+Marshal.GetLastWin32Error()); }
  void Scan(){ uint n=0; int sz=Marshal.SizeOf(typeof(Win.RIDL)); Win.GetRawInputDeviceList(null,ref n,(uint)sz); var l=new Win.RIDL[n+8]; n=(uint)l.Length; int got=Win.GetRawInputDeviceList(l,ref n,(uint)sz); if(got<0) return; var seen=new HashSet<IntPtr>(); var added=new List<Dev>();
   for(int i=0;i<got;i++){ var h=l[i].H; Dev d; if(devs.TryGetValue(h,out d)){ seen.Add(h); continue; } try{ d=Make(h,(int)l[i].Type); }catch(Exception e){ Log.Write("device: "+e.Message); d=null; } if(d==null) continue; seen.Add(h); devs[h]=d; added.Add(d); }
   var gone=devs.Where(x=>!seen.Contains(x.Key)).Select(x=>x.Value).ToList(); foreach(var d in gone){ devs.Remove(d.H); if(d.Pre!=IntPtr.Zero) Marshal.FreeHGlobal(d.Pre); }
   foreach(var d in devs.Values){ uint u=(uint)d.Page<<16|(uint)d.Usage; if(d.Type==1||d.Type==0&&!mouse) { if(d.Type==1&&usages.Add(1u<<16|6)) Register(1,6); continue; } if(d.Type==2&&usages.Add(u)) Register((ushort)d.Page,(ushort)d.Usage); }
   Midi(); if(added.Count>0||gone.Count>0){ if(!first) foreach(var d in added) if(d.Kind!="mouse") Tell(new Map{{"op","plug"},{"name",d.Name},{"kind",d.Kind}}); Tell(new Map{{"op","devices"},{"v",List()}}); } if(first) Log.Write("devices: "+string.Join(", ",devs.Values.Select(d=>d.Kind+" "+d.Name))); first=false; }
  static readonly string[] order={"pedal","pad","stick","buttons","mouse","keyboard","midi","media"};
  public object List(){ return devs.Values.Concat(midiDev.Values).GroupBy(d=>d.Key).Select(g=>{ var d=g.OrderBy(x=>Array.IndexOf(order,x.Kind)).First(); return (object)new Map{{"key",d.Key},{"name",d.Name},{"kind",d.Kind},{"ids",d.Vid==0?"":d.Vid.ToString("X4")+":"+d.Pid.ToString("X4")}}; }).ToArray(); }
  Dev Make(IntPtr h,int type){ uint n=0; Win.GetRawInputDeviceInfo(h,0x20000007,(StringBuilder)null,ref n); if(n==0||n>4096) return null; var sb=new StringBuilder((int)n+1); Win.GetRawInputDeviceInfo(h,0x20000007,sb,ref n); var d=new Dev{H=h,Type=type,Path=sb.ToString()}; if(d.Path.IndexOf("RDP_",StringComparison.OrdinalIgnoreCase)>=0) return null;
   var m=Regex.Match(d.Path,@"VID[_&](?:0[0-9A-F]{3})?([0-9A-F]{4}).*?PID[_&]([0-9A-F]{4})",RegexOptions.IgnoreCase); if(m.Success){ d.Vid=Convert.ToInt32(m.Groups[1].Value,16); d.Pid=Convert.ToInt32(m.Groups[2].Value,16); }
   if(type==2){ var info=new byte[32]; BitConverter.GetBytes(32).CopyTo(info,0); uint z=32; if(Win.GetRawInputDeviceInfo(h,0x2000000b,info,ref z)<0) return null; d.Page=BitConverter.ToUInt16(info,20); d.Usage=BitConverter.ToUInt16(info,22); if(d.Page>=0xFF00||d.Page==0xD||d.Usage==0) return null; if(d.Page==1&&(d.Usage==2||d.Usage==6||d.Usage>=0x80)) return null;
    uint p=0; Win.GetRawInputDeviceInfo(h,0x20000005,IntPtr.Zero,ref p); if(p==0) return null; d.Pre=Marshal.AllocHGlobal((int)p); Win.GetRawInputDeviceInfo(h,0x20000005,d.Pre,ref p); d.Vals=Hid.Values(d.Pre); int btn=Hid.Buttons(d.Pre); if(btn==0&&d.Vals.Length==0){ Marshal.FreeHGlobal(d.Pre); return null; } }
   var name=Product(d.Path); d.Kind=Kind(d,name); d.Name=string.IsNullOrWhiteSpace(name)?Plain(d):name.Trim(); var tail=Regex.Replace(d.Path,@"^\\\\\?\\|\{[0-9a-f-]+\}$","",RegexOptions.IgnoreCase).ToUpperInvariant();
   // One gadget often shows up as several devices. Those share a key made from its USB ids, so it is listed once.
   d.Key=d.Vid!=0?"usb:"+d.Vid.ToString("X4")+d.Pid.ToString("X4"):(type==0?"mouse:":type==1?"kb:":"hid:")+Short(tail); return d; }
  static string Short(string s){ uint h=2166136261; foreach(var c in s) h=unchecked((h^c)*16777619); return h.ToString("X8"); }
  static readonly Dictionary<int,string> known=new Dictionary<int,string>{{0x0C457403,"Foot pedal"},{0x0C457404,"Foot pedal"},{0x1A86E026,"Foot pedal"},{0x3553B001,"Foot pedal"},{0x05F300FF,"Foot pedal"},{0x0FD90086,"Stream Deck pedal"}};
  static string Kind(Dev d,string n){ n=(n??"").ToLowerInvariant(); if(known.ContainsKey(d.Vid<<16|d.Pid)||n.Contains("pedal")||n.Contains("footswitch")||n.Contains("foot switch")) return "pedal"; if(d.Type==0) return "mouse"; if(d.Type==1) return "keyboard"; if(d.Page==0xC) return "media"; if(d.Page==1&&(d.Usage==5||d.Path.IndexOf("IG_",StringComparison.OrdinalIgnoreCase)>=0)) return "pad"; if(d.Page==1&&(d.Usage==4||d.Usage==8)) return "stick"; return "buttons"; }
  static string Plain(Dev d){ string s; if(known.TryGetValue(d.Vid<<16|d.Pid,out s)) return s; switch(d.Kind){ case "keyboard": return d.Vid==0?"Built-in keyboard":"USB keyboard"; case "mouse": return "Mouse"; case "pad": return d.Vid==0x45E?"Xbox controller":"Controller"; case "stick": return "Joystick or adapter"; case "media": return "Media keys"; } return "Button device"; }
  static string Product(string path){ using(var f=Win.CreateFile(path,0,3,IntPtr.Zero,3,0,IntPtr.Zero)){ if(f.IsInvalid) return null; var b=new byte[254]; if(!Hid.HidD_GetProductString(f,b,b.Length)) return null; var s=Encoding.Unicode.GetString(b); int i=s.IndexOf('\0'); return i>=0?s.Substring(0,i):s; } }
  protected override void WndProc(ref Message m){ try{ if(m.Msg==0xFF) Raw(m.LParam); else if(m.Msg==0xFE){ soon.Stop(); soon.Start(); } else if(m.Msg==0x3C3) MidiMsg(m.WParam,(int)m.LParam); }catch(Exception e){ Log.Write("input: "+e); } base.WndProc(ref m); }
  void Raw(IntPtr l){ uint n=0; uint hs=(uint)(8+2*IntPtr.Size); Win.GetRawInputData(l,0x10000003,null,ref n,hs); if(n==0||n>1<<16) return; if(buf.Length<n) buf=new byte[n]; if(Win.GetRawInputData(l,0x10000003,buf,ref n,hs)<=0) return; int type=BitConverter.ToInt32(buf,0); var h=IntPtr.Size==8?new IntPtr(BitConverter.ToInt64(buf,8)):new IntPtr(BitConverter.ToInt32(buf,8)); Dev d; if(!devs.TryGetValue(h,out d)){ if(type==1&&h==IntPtr.Zero) d=soft; else return; } int o=(int)hs;
   if(type==1){ int fl=BitConverter.ToUInt16(buf,o+2),vk=BitConverter.ToUInt16(buf,o+6),mk=BitConverter.ToUInt16(buf,o); if(vk==255||vk==0) return; bool e0=(fl&2)!=0; string c="K"+Key(vk,e0,mk); if((fl&1)==0) Press(d,c); else d.Down.Remove(c); }
   else if(type==0){ int b=BitConverter.ToUInt16(buf,o+4),x=BitConverter.ToUInt16(buf,o+6); if(b==0) return; for(int i=0;i<3;i++){ if((b&(1<<(2*i)))!=0) Press(d,"M"+(i+1)); if((b&(2<<(2*i)))!=0) d.Down.Remove("M"+(i+1)); } if((b&0x40)!=0) Press(d,"M"+(3+x)); if((b&0x80)!=0) d.Down.Remove("M"+(3+x)); }
   else if(type==2){ int size=BitConverter.ToInt32(buf,o),cnt=BitConverter.ToInt32(buf,o+4); for(int i=0;i<cnt;i++) Report(d,o+8+i*size,size); } }
  readonly Dev soft=new Dev{Name="On-screen or remapped keys",Kind="keyboard",Key="kb:soft",Type=1};
  // Left/right and numpad keys are kept apart, and so are the numpad Enter and main Enter.
  static string Key(int vk,bool e0,int mk){ if(vk==0x10) vk=mk==0x36?0xA1:0xA0; else if(vk==0x11) vk=e0?0xA3:0xA2; else if(vk==0x12) vk=e0?0xA5:0xA4; else if(vk==0x0D&&e0) return "NumEnter"; else if(!e0){ int[] nav={0x2D,0x2E,0x23,0x24,0x21,0x22,0x25,0x26,0x27,0x28,0x0C}; string[] np={"Insert","Delete","End","Home","PageUp","PageDown","Left","Up","Right","Down","Clear"}; int i=Array.IndexOf(nav,vk); if(i>=0) return "Num"+np[i]; } return ((Keys)vk).ToString(); }
  readonly ushort[] list=new ushort[256];
  void Report(Dev d,int off,int size){ if(!Listen&&!wantHid) return; bool gotB=false,gotC=false; var now=new HashSet<string>(); var rep=new byte[size]; Buffer.BlockCopy(buf,off,rep,0,size); int id=rep.Length>0?rep[0]:0; foreach(ushort page in d.Page==0xC?new ushort[]{9,0xC}:new ushort[]{9}){ uint n=(uint)list.Length; if(Hid.HidP_GetUsages(0,page,0,list,ref n,d.Pre,rep,(uint)size)==0x110000){ if(page==9) gotB=true; else gotC=true; for(int i=0;i<n;i++) now.Add((page==9?"B":"C")+list[i]); } }
   foreach(var v in d.Vals){ if(v.Page!=1) continue; if(v.Report!=0&&v.Report!=id) continue; uint r; if(Hid.HidP_GetUsageValue(0,1,v.Link,(ushort)v.Usage,out r,d.Pre,rep,(uint)size)!=0x110000) continue;
    if(v.Usage==0x39){ int span=v.Max-v.Min; int x=(int)r-v.Min; if(x>=0&&x<=span&&span>=3){ if(span==3) x*=2; string[] w={"Up","UpRight","Right","DownRight","Down","DownLeft","Left","UpLeft"}; if(x<8) now.Add("H"+w[x]); } continue; }
    if(v.Usage<0x30||v.Usage>0x38) continue; double lo=v.Min,hi=v.Max; if(hi<=lo){ lo=0; hi=Math.Pow(2,v.Bits)-1; } double val=r; if(lo<0&&v.Bits<32&&(r&(1u<<(v.Bits-1)))!=0) val=(double)r-Math.Pow(2,v.Bits); val=(val-lo)/(hi-lo); int k=v.Usage; double rest; if(!d.Rest.TryGetValue(k,out rest)){ rest=val<.15?0:val>.85?1:.5; d.Rest[k]=rest; } string nm="A"+"XYZRSTUVW"[k-0x30]; foreach(var sg in new[]{1,-1}){ var c=nm+(sg>0?"+":"-"); double q=(val-rest)*sg/(rest==.5?.5:1); if(q>(d.Down.Contains(c)?.35:.6)) now.Add(c); } }
   // A device can send several kinds of report. Only the controls this one carries may count as let go.
   var prior=d.Down.Where(c=>!now.Contains(c)).ToList(); foreach(var c in now) if(!d.Down.Contains(c)) Press(d,c); foreach(var c in prior){ bool mine=c[0]=='B'?gotB:c[0]=='C'?gotC:d.Vals.Any(v=>(v.Report==0||v.Report==id)&&(c[0]=='H'?v.Usage==0x39:v.Usage==0x30+"XYZRSTUVW".IndexOf(c[1]))); if(mine) d.Down.Remove(c); } }
  void Press(Dev d,string c){ if(!d.Down.Add(c)) return; bool hit=false; if(!Muted()) foreach(var b in binds) if(b.Ctl==c&&(string.IsNullOrEmpty(b.Dev)||b.Dev==d.Key)){ hit=true; Act(b.Act); } if(Listen) Tell(new Map{{"op","press"},{"dev",d.Key},{"name",d.Name},{"kind",d.Kind},{"ctl",c},{"hit",hit}}); }
  // ---- MIDI pads and pedals ----
  void Midi(){ var want=new HashSet<int>(); if(useMidi) for(int i=0;i<Win.midiInGetNumDevs();i++) want.Add(i); if(want.SetEquals(midi.Keys)) return; foreach(var h in midi.Values){ Win.midiInStop(h); Win.midiInClose(h); } midi.Clear(); midiDev.Clear(); foreach(var i in want){ IntPtr h; if(Win.midiInOpen(out h,i,Handle,IntPtr.Zero,0x10000)!=0) continue; var c=new Win.MIDICAPS(); Win.midiInGetDevCaps((IntPtr)i,ref c,Marshal.SizeOf(typeof(Win.MIDICAPS))); midi[i]=h; midiDev[h]=new Dev{Name=c.Name,Kind="midi",Key="midi:"+Short(c.Name??""),H=h}; Win.midiInStart(h); } Tell(new Map{{"op","devices"},{"v",List()}}); }
  void MidiMsg(IntPtr h,int m){ Dev d; if(!midiDev.TryGetValue(h,out d)) return; int st=m&0xF0,n=m>>8&127,v=m>>16&127; if(st==0x90&&v>0) Press(d,"N"+n); else if(st==0x80||st==0x90) d.Down.Remove("N"+n); else if(st==0xB0){ if(v>=64) Press(d,"P"+n); else d.Down.Remove("P"+n); } }
 }
 public static class Hid {
  public struct Value { public int Page,Usage,Report,Bits,Min,Max; public ushort Link; }
  [DllImport("hid.dll")] static extern int HidP_GetCaps(IntPtr p,byte[] caps);
  [DllImport("hid.dll")] static extern int HidP_GetValueCaps(int type,byte[] caps,ref ushort n,IntPtr p);
  [DllImport("hid.dll")] public static extern int HidP_GetUsages(int type,ushort page,ushort link,[Out] ushort[] l,ref uint n,IntPtr p,byte[] rep,uint len);
  [DllImport("hid.dll")] public static extern int HidP_GetUsageValue(int type,ushort page,ushort link,ushort usage,out uint v,IntPtr p,byte[] rep,uint len);
  [DllImport("hid.dll")] [return:MarshalAs(UnmanagedType.U1)] public static extern bool HidD_GetProductString(SafeFileHandle h,byte[] b,int n);

  public static int Buttons(IntPtr p){ var c=new byte[64]; return HidP_GetCaps(p,c)==0x110000?BitConverter.ToUInt16(c,46):0; }
  public static Value[] Values(IntPtr p){ var c=new byte[64]; if(HidP_GetCaps(p,c)!=0x110000) return new Value[0]; ushort n=BitConverter.ToUInt16(c,48); if(n==0) return new Value[0]; var b=new byte[72*n]; if(HidP_GetValueCaps(0,b,ref n,p)!=0x110000) return new Value[0]; var l=new List<Value>(); for(int i=0;i<n;i++){ int o=i*72; bool range=b[o+12]!=0; int a=BitConverter.ToUInt16(b,o+56),z=range?BitConverter.ToUInt16(b,o+58):a; for(int u=a;u<=z&&u<a+32;u++) l.Add(new Value{Page=BitConverter.ToUInt16(b,o),Report=b[o+2],Link=BitConverter.ToUInt16(b,o+6),Bits=BitConverter.ToUInt16(b,o+18),Min=BitConverter.ToInt32(b,o+40),Max=BitConverter.ToInt32(b,o+44),Usage=u}); } return l.ToArray(); }
 }
 public static class Win {
  // Plain pointers, not strings: Windows hands back its own memory here, and .NET would free a string it did not make.
  [StructLayout(LayoutKind.Sequential)] struct WC{ public uint Style; public IntPtr Proc; public int Cls,Wnd; public IntPtr Inst,Icon,Cursor,Brush,Menu,Name; }
  [DllImport("user32.dll",SetLastError=true,EntryPoint="RegisterClassW",ExactSpelling=true)] static extern ushort RegisterClass(ref WC c);
  [DllImport("user32.dll",EntryPoint="GetClassInfoW",ExactSpelling=true)] static extern bool GetClassInfo(IntPtr i,[MarshalAs(UnmanagedType.LPWStr)] string n,out WC c);
  [DllImport("user32.dll")] static extern IntPtr LoadCursor(IntPtr i,IntPtr n);
  [DllImport("kernel32.dll",CharSet=CharSet.Unicode)] static extern IntPtr GetModuleHandle(string n);
  [DllImport("kernel32.dll",CharSet=CharSet.Ansi,BestFitMapping=false)] static extern IntPtr GetProcAddress(IntPtr m,string n);
  // A window class of our own for the timer to build on. Null if Windows won't have it, and then the usual one is used.
  public static string ObsClass(string name){ try{ var c=new WC{Style=0x4000|8,Proc=GetProcAddress(GetModuleHandle("user32.dll"),"DefWindowProcW"),Inst=GetModuleHandle(null),Cursor=LoadCursor(IntPtr.Zero,(IntPtr)32512),Name=Marshal.StringToHGlobalUni(name)}; if(c.Proc==IntPtr.Zero) return null; RegisterClass(ref c); WC o; if(GetClassInfo(IntPtr.Zero,name,out o)) return name; Log.Write("window class: not found"); }catch(Exception e){ Log.Write("window class: "+e.Message); } return null; }
  [StructLayout(LayoutKind.Sequential)] public struct RID{ public ushort Page,Usage; public uint Flags; public IntPtr Target; }
  [StructLayout(LayoutKind.Sequential)] public struct RIDL{ public IntPtr H; public uint Type; }
  [StructLayout(LayoutKind.Sequential,CharSet=CharSet.Unicode)] public struct MIDICAPS{ public ushort Mid,Pid; public uint Ver; [MarshalAs(UnmanagedType.ByValTStr,SizeConst=32)] public string Name; public uint Sup; }
  [DllImport("user32.dll",SetLastError=true)] public static extern bool RegisterRawInputDevices(RID[] r,uint n,int sz);
  [DllImport("user32.dll")] public static extern int GetRawInputDeviceList([Out] RIDL[] l,ref uint n,uint sz);
  [DllImport("user32.dll",CharSet=CharSet.Unicode,EntryPoint="GetRawInputDeviceInfoW")] public static extern int GetRawInputDeviceInfo(IntPtr h,uint c,StringBuilder s,ref uint n);
  [DllImport("user32.dll",EntryPoint="GetRawInputDeviceInfoW")] public static extern int GetRawInputDeviceInfo(IntPtr h,uint c,byte[] s,ref uint n);
  [DllImport("user32.dll",EntryPoint="GetRawInputDeviceInfoW")] public static extern int GetRawInputDeviceInfo(IntPtr h,uint c,IntPtr s,ref uint n);
  [DllImport("user32.dll")] public static extern int GetRawInputData(IntPtr h,uint c,byte[] b,ref uint n,uint hs);
  [DllImport("kernel32.dll",CharSet=CharSet.Unicode,SetLastError=true)] public static extern SafeFileHandle CreateFile(string n,uint a,uint s,IntPtr p,uint d,uint f,IntPtr t);
  [DllImport("winmm.dll")] public static extern int midiInGetNumDevs();
  [DllImport("winmm.dll",CharSet=CharSet.Unicode,EntryPoint="midiInGetDevCapsW")] public static extern int midiInGetDevCaps(IntPtr i,ref MIDICAPS c,int sz);
  [DllImport("winmm.dll")] public static extern int midiInOpen(out IntPtr h,int i,IntPtr cb,IntPtr inst,int flags);
  [DllImport("winmm.dll")] public static extern int midiInStart(IntPtr h);
  [DllImport("winmm.dll")] public static extern int midiInStop(IntPtr h);
  [DllImport("winmm.dll")] public static extern int midiInClose(IntPtr h);
  [DllImport("user32.dll")] public static extern bool SetProcessDpiAwarenessContext(IntPtr v);
  [DllImport("user32.dll")] public static extern bool AllowSetForegroundWindow(int pid);
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h,int c);
  [DllImport("user32.dll")] public static extern short GetAsyncKeyState(int k);
  [DllImport("user32.dll")] public static extern int GetDpiForWindow(IntPtr h);
  [DllImport("user32.dll")] public static extern int GetDpiForSystem();
  [DllImport("user32.dll")] static extern bool SetWindowPos(IntPtr h,IntPtr a,int x,int y,int w,int t,uint f); public static void Above(IntPtr h){ try{ SetWindowPos(h,IntPtr.Zero,0,0,0,0,0x13); }catch(DllNotFoundException){}catch(EntryPointNotFoundException){} }
  public delegate bool EnumProc(IntPtr h,IntPtr l); [DllImport("user32.dll")] static extern bool EnumWindows(EnumProc f,IntPtr l); [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h,out uint pid); [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h); [DllImport("user32.dll")] static extern int GetWindowTextLength(IntPtr h);
  // A window you could actually see or restore: visible and with a name.
  public static bool HasWindow(int pid){ bool yes=false; EnumWindows((h,l)=>{ uint p; GetWindowThreadProcessId(h,out p); if(p==pid&&IsWindowVisible(h)&&GetWindowTextLength(h)>0){ yes=true; return false; } return true; },IntPtr.Zero); return yes; }
  [DllImport("user32.dll",CharSet=CharSet.Unicode)] static extern int GetWindowText(IntPtr h,StringBuilder s,int n);
  // The names of the windows you can see, with the program each belongs to. Used to find the game you have open.
  public static List<KeyValuePair<string,string>> Titles(){ var l=new List<KeyValuePair<string,string>>(); var me=System.Diagnostics.Process.GetCurrentProcess().Id; EnumWindows((h,x)=>{ if(!IsWindowVisible(h)||GetWindowTextLength(h)<3) return true; uint p; GetWindowThreadProcessId(h,out p); if(p==me) return true; var b=new StringBuilder(300); GetWindowText(h,b,300); string n; try{ n=System.Diagnostics.Process.GetProcessById((int)p).ProcessName; }catch(Exception){ return true; } l.Add(new KeyValuePair<string,string>(n,b.ToString())); return true; },IntPtr.Zero); return l; }
  public static double Dpi(){ try{ int d=GetDpiForSystem(); if(d>=96) return d/96.0; }catch(EntryPointNotFoundException){}catch(DllNotFoundException){} return 1; }
  [DllImport("user32.dll")] public static extern bool ReleaseCapture();
  [DllImport("user32.dll")] public static extern IntPtr SendMessage(IntPtr h,int m,IntPtr w,IntPtr l);
  [DllImport("dwmapi.dll")] public static extern int DwmSetWindowAttribute(IntPtr h,int a,ref int v,int s);
  [DllImport("kernel32.dll",CharSet=CharSet.Unicode,SetLastError=true)] public static extern IntPtr LoadLibrary(string f);
 }
}
