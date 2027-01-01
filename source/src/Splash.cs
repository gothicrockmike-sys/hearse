// A short opening: a line of light opens like an old TV, the name comes up out of the static, a gleam runs across it, and it fades into your timer.
// It has a thread of its own, so it stays smooth while everything else is loading.
using System;using System.Collections.Generic;using System.Diagnostics;using System.Drawing;using System.Drawing.Drawing2D;using System.Drawing.Imaging;using System.IO;using System.Threading;using System.Windows.Forms;
namespace Paceline { using Map=Dictionary<string,object>;
 public class Splash:Form {
  const double Hold=2.15,Fade=.38; static Splash me; static volatile bool ready; static Action then; static readonly object g=new object();
  readonly Bitmap word,glow,snow; readonly Color bg,ink,ac; readonly Stopwatch sw=new Stopwatch(); readonly System.Windows.Forms.Timer tk; readonly double k; double end=-1; readonly Random rn=new Random(); System.Media.SoundPlayer snd;
  public static void Begin(string ui,Map c,bool sound){ if(!File.Exists(Path.Combine(ui,"splash","word.png"))) return; var up=new ManualResetEvent(false); var t=new Thread(()=>{ try{ var s=new Splash(ui,c,sound); lock(g) me=s; s.Shown+=(x,y)=>up.Set(); Application.Run(s); }catch(Exception e){ Log.Write("splash: "+e.Message); } finally{ lock(g) me=null; up.Set(); Done(); } }){IsBackground=true,Name="splash"}; t.SetApartmentState(ApartmentState.STA); t.Start(); up.WaitOne(1500); }
  // Say the timer is ready. The action runs when the splash starts to fade, or right away if there is none.
  public static void Finish(Action a){ lock(g){ then=a; ready=true; if(me!=null) return; } Done(); }
  public static void Kill(){ Splash s; lock(g) s=me; if(s!=null) try{ s.BeginInvoke(new Action(s.Close)); }catch(InvalidOperationException){} }
  static void Done(){ Action a; lock(g){ if(!ready) return; a=then; then=null; } if(a!=null) try{ a(); }catch(InvalidOperationException){} }
  static Color Col(Map c,string n,string d){ try{ return ColorTranslator.FromHtml((c==null?null:c.S(n))??d); }catch{ return ColorTranslator.FromHtml(d); } }
  Splash(string ui,Map c,bool sound){ var d=Path.Combine(ui,"splash"); word=new Bitmap(Path.Combine(d,"word.png")); glow=new Bitmap(Path.Combine(d,"glow.png")); bg=Col(c,"bg2","#101318"); ink=Col(c,"text","#ffffff"); ac=Col(c,"accent","#e84a65"); if(ink.GetBrightness()<.5){ var t=bg; bg=ink; ink=t; } k=Win.Dpi();
   snow=new Bitmap(220,124,PixelFormat.Format32bppArgb); for(int y=0;y<snow.Height;y++) for(int x=0;x<snow.Width;x++){ int v=rn.Next(256); snow.SetPixel(x,y,Color.FromArgb(v/2,v,v,v)); }
   Text="Paceline"; FormBorderStyle=FormBorderStyle.None; ShowInTaskbar=false; TopMost=true; BackColor=bg; StartPosition=FormStartPosition.Manual; AutoScaleMode=AutoScaleMode.None; int w=(int)(640*k),h=(int)(360*k); var a=Screen.PrimaryScreen.WorkingArea; Bounds=new Rectangle(a.X+(a.Width-w)/2,a.Y+(a.Height-h)/2,w,h);
   SetStyle(ControlStyles.AllPaintingInWmPaint|ControlStyles.UserPaint|ControlStyles.OptimizedDoubleBuffer|ControlStyles.Opaque,true); Cursor=Cursors.Default; Click+=(s,e)=>{ if(ready&&end<0) Go(); };
   var f=Path.Combine(d,"open.wav"); if(sound&&File.Exists(f)) try{ snd=new System.Media.SoundPlayer(f); snd.Load(); }catch{ snd=null; }
   tk=new System.Windows.Forms.Timer{Interval=15}; tk.Tick+=(s,e)=>Step(); Shown+=(s,e)=>{ sw.Start(); tk.Start(); if(snd!=null) try{ snd.Play(); }catch{} }; }
  protected override bool ShowWithoutActivation{ get{ return true; } }
  void Go(){ end=sw.Elapsed.TotalSeconds; Done(); }
  void Step(){ double t=sw.Elapsed.TotalSeconds; if(end<0&&((ready&&t>=Hold)||t>12)) Go(); if(end>=0){ double q=(t-end)/Fade; if(q>=1){ tk.Stop(); Close(); return; } Opacity=1-q; } Invalidate(); }
  static double Ease(double x){ x=Math.Max(0,Math.Min(1,x)); return 1-Math.Pow(1-x,3); }
  static double Ramp(double t,double a,double b){ return Math.Max(0,Math.Min(1,(t-a)/(b-a))); }
  static ImageAttributes Tint(Color c,double a){ var m=new ColorMatrix(new[]{ new float[]{0,0,0,0,0},new float[]{0,0,0,0,0},new float[]{0,0,0,0,0},new float[]{0,0,0,(float)Math.Max(0,Math.Min(1,a)),0},new float[]{c.R/255f,c.G/255f,c.B/255f,0,1} }); var i=new ImageAttributes(); i.SetColorMatrix(m); return i; }
  static void Put(Graphics q,Bitmap b,RectangleF r,Color c,double a){ if(a<=0) return; using(var i=Tint(c,a)) q.DrawImage(b,new[]{new PointF(r.X,r.Y),new PointF(r.Right,r.Y),new PointF(r.X,r.Bottom)},new RectangleF(0,0,b.Width,b.Height),GraphicsUnit.Pixel,i); }
  protected override void OnPaint(PaintEventArgs e){ var q=e.Graphics; double t=sw.Elapsed.TotalSeconds; float W=ClientSize.Width,H=ClientSize.Height; q.Clear(bg); q.InterpolationMode=InterpolationMode.Bilinear; q.PixelOffsetMode=PixelOffsetMode.HighSpeed;
   // the line that opens
   double o=Ease(Ramp(t,.05,.5)); if(t<.62){ float lw=(float)(W*.92*Ease(Ramp(t,0,.24))),lh=(float)(2*k+H*.5*Math.Pow(Ramp(t,.2,.55),2)); int al=(int)(230*(1-Ramp(t,.28,.62))); using(var b=new SolidBrush(Color.FromArgb(al,ink))) q.FillRectangle(b,(W-lw)/2,(H-lh)/2,lw,lh); }
   float sc=(float)(.93+.07*Ease(Ramp(t,.25,1.7))+.012*Ramp(t,1.7,3.5)),ww=W*.66f*sc,hh=ww*word.Height/word.Width; var r=new RectangleF((W-ww)/2,(H-hh)/2,ww,hh);
   // light behind the name: bright as it lands, then low and steady
   double gl=Ramp(t,.25,.7)*(1-.55*Ramp(t,.8,1.7)); float gw=ww*1.55f,gh=gw*glow.Height/glow.Width; Put(q,glow,new RectangleF((W-gw)/2,(H-gh)/2,gw,gh),ac,gl);
   Put(q,word,r,ink,Ramp(t,.3,.85));
   // the gleam
   double s=Ramp(t,.95,1.6); if(s>0&&s<1){ float x=r.X-r.Width*.25f+(float)s*r.Width*1.5f,bw=r.Width*.11f; var st=q.Save(); using(var p=new GraphicsPath()){ p.AddPolygon(new[]{new PointF(x,r.Y-10),new PointF(x+bw,r.Y-10),new PointF(x+bw-r.Height*.45f,r.Bottom+10),new PointF(x-r.Height*.45f,r.Bottom+10)}); q.SetClip(p); Put(q,word,r,Color.White,1); Put(q,word,r,ac,.35); } q.Restore(st); }
   // static, gone by the time the name is clear
   double sn=.55*(1-Ramp(t,.3,1.05)); if(sn>0){ q.InterpolationMode=InterpolationMode.NearestNeighbor; int ox=rn.Next(40),oy=rn.Next(24); using(var i=new ImageAttributes()){ i.SetColorMatrix(new ColorMatrix{Matrix33=(float)sn}); q.DrawImage(snow,new Rectangle(0,0,(int)W,(int)H),ox,oy,180,100,GraphicsUnit.Pixel,i); } }
  }
  protected override void Dispose(bool d){ if(d){ tk.Dispose(); word.Dispose(); glow.Dispose(); snow.Dispose(); } base.Dispose(d); }
 }
}
