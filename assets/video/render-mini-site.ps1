$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$videoDir = $PSScriptRoot
$framesDir = Join-Path $env:TEMP ('valenco-coding-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $videoDir -Force | Out-Null
New-Item -ItemType Directory -Path $framesDir | Out-Null

$renderer = @'
using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Drawing.Text;
using System.IO;

public static class ValencoMiniSiteVideo {
  const int W = 1280, H = 720, Fps = 24;
  static readonly string[] Html = {
    "<main class=\"hero\">",
    "  <p>Valenço Dev</p>",
    "  <h1>Ideias na web.</h1>",
    "  <a href=\"#projetos\">Ver projetos</a>",
    "</main>"
  };
  static readonly string[] Css = {
    ".hero {", "  min-height: 100vh;", "  display: grid;",
    "  place-content: center;", "}", "h1 { color: #8abfff; }"
  };
  static readonly Font Ui = new Font("Segoe UI", 10, FontStyle.Regular, GraphicsUnit.Pixel);
  static readonly Font UiSmall = new Font("Segoe UI", 9, FontStyle.Regular, GraphicsUnit.Pixel);
  static readonly Font UiBold = new Font("Segoe UI", 11, FontStyle.Bold, GraphicsUnit.Pixel);
  static readonly Font Mono = new Font("Consolas", 14, FontStyle.Regular, GraphicsUnit.Pixel);
  static readonly Font MonoSmall = new Font("Consolas", 11, FontStyle.Regular, GraphicsUnit.Pixel);
  static readonly string[] Palette = { "#0b1018", "#111821", "#0e141d", "#263343", "#8191a5", "#d8e3f2", "#7cbcff", "#c4a5ff", "#72dfc1", "#f0ca7b" };
  static double[][] HtmlTimes, CssTimes;
  static double CssStart, DurationValue;
  public static double Duration { get { return DurationValue; } }

  static Color C(string s) { return ColorTranslator.FromHtml(s); }
  static int TotalCounts(int[] values) { int n=0; foreach(int x in values)n+=x; return n; }
  static int TotalCharacters(string[] values) { int n=0; foreach(string x in values)n+=x.Length; return n; }
  static SolidBrush Brush(string s) { return new SolidBrush(C(s)); }
  static void Text(Graphics g, string s, Font f, string color, float x, float y) {
    if (s.Length == 0) return;
    using (var b = Brush(color)) g.DrawString(s, f, b, x, y, StringFormat.GenericTypographic);
  }
  static float Width(Graphics g, string s, Font f) { return s.Length == 0 ? 0 : g.MeasureString(s, f, new PointF(0,0), StringFormat.GenericTypographic).Width; }
  static void Rect(Graphics g, string color, float x, float y, float w, float h) { using (var b = Brush(color)) g.FillRectangle(b, x, y, w, h); }
  static void Line(Graphics g, string color, float x1, float y1, float x2, float y2) { using (var p = new Pen(C(color), 1)) g.DrawLine(p, x1, y1, x2, y2); }
  static void Rounded(Graphics g, string color, float x, float y, float w, float h, float r, string border = null) {
    using (var p = new GraphicsPath()) {
      p.AddArc(x, y, 2*r, 2*r, 180, 90); p.AddArc(x+w-2*r, y, 2*r, 2*r, 270, 90);
      p.AddArc(x+w-2*r, y+h-2*r, 2*r, 2*r, 0, 90); p.AddArc(x, y+h-2*r, 2*r, 2*r, 90, 90); p.CloseFigure();
      using (var b = Brush(color)) g.FillPath(b, p);
      if (border != null) using (var pen = new Pen(C(border), 1)) g.DrawPath(pen, p);
    }
  }
  static double[][] Timeline(string[] lines, double start, out double end) {
    double t = start; var all = new double[lines.Length][];
    for (int row=0; row<lines.Length; row++) {
      all[row] = new double[lines[row].Length];
      for (int i=0; i<lines[row].Length; i++) {
        char ch = lines[row][i]; int variation=(i*17+row*13)%11;
        double d = ch == ' ' ? .036 + variation*.002 : "{}<>/;:=().,".IndexOf(ch) >= 0 ? .105 + variation*.006 : .047 + variation*.005;
        t += d; all[row][i] = t;
      }
      t += .20 + ((row*7+lines[row].Length)%5)*.047;
    }
    end = t; return all;
  }  static int[] Visible(string[] lines, double[][] times, double t, out int active) {
    int[] counts = new int[lines.Length]; active = -1;
    for (int i=0; i<lines.Length; i++) {
      while (counts[i] < times[i].Length && t >= times[i][counts[i]]) counts[i]++;
      if (counts[i] < lines[i].Length && active < 0) active = i;
    }
    return counts;
  }
  static void Backdrop(Graphics g) {
    using (var b = new LinearGradientBrush(new Rectangle(0,0,W,H), C("#080d15"), C("#111a27"), 25f)) g.FillRectangle(b,0,0,W,H);
    using (var b = new SolidBrush(Color.FromArgb(22,83,143,217))) g.FillEllipse(b,770,-180,700,600);
  }
  static void App(Graphics g, bool css, int[] counts, int active, double t, double cssProgress) {
    Rect(g,"#0d131c",0,0,W,42); Line(g,"#243142",0,41,W,41);
    Rounded(g,"#69b3ff",15,12,18,18,5); Text(g,"V",UiBold,"#071426",20,14);
    Text(g,"mini-site",UiBold,"#dce6f4",43,14); Text(g,"—",UiSmall,"#5e7189",107,15); Text(g,"gravação de tela",UiSmall,"#8092aa",119,15);
    Rounded(g,"#f06f78",1134,17,7,7,4); Text(g,"REC",UiSmall,"#b9c6d6",1148,13); Text(g,"⋯",UiBold,"#8c9cb1",1229,11);
    Rect(g,"#0b1118",0,42,48,H-42); Rect(g,"#0e151e",48,42,194,H-42); Line(g,"#293544",241,42,241,H);
    Text(g,"▦",UiBold,"#c6d4e6",16,65); Text(g,"⌕",Ui,"#71849a",16,105); Text(g,"◷",Ui,"#71849a",16,145); Text(g,"◇",Ui,"#71849a",16,185);
    Text(g,"EXPLORER",UiSmall,"#93a2b5",63,60); Text(g,"⋯",UiBold,"#71849a",217,57);
    Text(g,"⌄",UiBold,"#9caec3",63,89); Text(g,"VALENÇO DEV",UiBold,"#bac9dc",79,89);
    Text(g,"⌄",UiBold,"#9caec3",78,118); Text(g,"mini-site",Ui,"#9eafc5",94,118);
    Rounded(g,css?"#1a2b40":"#172536",72,143,165,27,5,css?"#33506d":null); Text(g,"‹/›",UiSmall,"#8fc5ff",82,151); Text(g,"index.html",Ui,"#d7e4f4",101,151);
    Rounded(g,css?"#172536":"#1a2b40",72,174,165,27,5,css?null:"#33506d"); Text(g,"#",UiBold,"#b5a4ff",82,181); Text(g,"style.css",Ui,"#d7e4f4",101,181);
    Text(g,"ARQUIVOS",UiSmall,"#71839a",63,225); Text(g,"OUTLINE",UiSmall,"#71839a",63,253);
    Rect(g,"#111821",242,42,541,H-42); Rect(g,"#151d27",242,42,541,36); Line(g,"#293544",242,78,783,78);
    Rounded(g,css?"#1b2531":"#202d3d",255,47,153,30,5,css?null:"#304862"); Text(g,"‹/›",UiSmall,"#8fc5ff",265,56); Text(g,"index.html",Ui,"#dbe5f3",291,55); Text(g,"×",UiSmall,"#71839a",393,55);
    Rounded(g,css?"#202d3d":"#1b2531",414,47,137,30,5,css?"#304862":null); Text(g,"#",UiBold,"#b5a4ff",424,54); Text(g,"style.css",Ui,"#b8c5d6",441,55);
    Text(g,"⌄",UiSmall,"#6d8097",265,92); Text(g,css?"style.css":"index.html",UiSmall,"#7e91a8",285,92); Text(g,"›",UiSmall,"#546980",351,92); Text(g,css?".hero":"main",UiSmall,"#8aa0bb",367,92);
    string[] lines=css?new[]{".hero {","  min-height: 100vh;","  display: grid;","  place-content: center;","}","h1 { color: #8abfff; }"}:new[]{"<main class=\"hero\">","  <p>Valenço Dev</p>","  <h1>Ideias na web.</h1>","  <a href=\"#projetos\">Ver projetos</a>","</main>"};
    float x=307,y=130,row=29;
    for(int i=0;i<lines.Length;i++){
      if(i==active) Rect(g,"#182332",242,y+i*row-3,541,row);
      Text(g,(i+1).ToString("00"),MonoSmall,"#53677f",263,y+i*row);
      int n=Math.Min(counts[i],lines[i].Length); string v=lines[i].Substring(0,n);
      string col=lines[i].StartsWith("<")?"#89b7ff":(lines[i].StartsWith(".")||lines[i].StartsWith("h1")?"#d4adff":"#d7e4f5");
      Text(g,v,Mono,col,x,y+i*row-2);
      if(i==active && t% .86 < .52) Rect(g,"#8bc4ff",x+Width(g,v,Mono),y+i*row-1,2,20);
    }
    Rect(g,"#14233a",0,H-23,W,23); Text(g,"‹/›  HTML",UiSmall,"#98c9ff",14,H-18); Text(g,"UTF-8",UiSmall,"#8b9bb1",1094,H-18); Text(g,"Ln "+(active+1)+", Col "+(active>=0?counts[active]+1:1),UiSmall,"#8b9bb1",1164,H-18);
    int[] previewHtml=counts;
    if(css){previewHtml=new int[Html.Length];for(int i=0;i<Html.Length;i++)previewHtml[i]=Html[i].Length;}
    Preview(g,previewHtml,css,t,cssProgress); Mouse(g,t);
  }
  static string Partial(string line,int n,string open,string close){string v=line.Substring(0,Math.Min(n,line.Length));int a=v.IndexOf(open,StringComparison.Ordinal);if(a<0)return "";a+=open.Length;int b=v.IndexOf(close,a,StringComparison.Ordinal);return b>=0?v.Substring(a,b-a):v.Substring(a);}
  static void Preview(Graphics g,int[] hc,bool css,double t,double cssProgress){
    Rect(g,"#0c131d",783,42,W-783,H-42); Line(g,"#293544",783,42,783,H); Rect(g,"#111923",783,42,W-783,36); Line(g,"#293544",783,78,W,78);
    Text(g,"◉",UiSmall,"#7fc9a8",802,54); Text(g,"LIVE PREVIEW",UiSmall,"#aab9cb",821,54); Rounded(g,"#0b1119",974,48,246,23,7,"#283646"); Text(g,"⌑  localhost:5500/index.html",UiSmall,"#8394a9",986,54);
    int[] htmlLengths={"<main class=\"hero\">".Length,"  <p>Valenço Dev</p>".Length,"  <h1>Ideias na web.</h1>".Length,"  <a href=\"#projetos\">Ver projetos</a>".Length,"</main>".Length};
    float htmlProgress=(float)TotalCounts(hc)/TotalCounts(htmlLengths); float styled=Math.Max(0,Math.Min(1,(float)((cssProgress-.02)/.4)));
    Color page=Blend(C("#f6f8fb"),C("#091321"),styled); using(var b=new SolidBrush(page))g.FillRectangle(b,784,79,495,H-102);
    bool dark=styled>.55f; string ink=dark?"#eef4fb":"#14202d";
    if(styled>.15f) using(var p=new Pen(Color.FromArgb((int)(18*styled),135,183,255),1)){for(int x=784;x<1280;x+=32)g.DrawLine(p,x,79,x,H-23);for(int y=79;y<H-23;y+=32)g.DrawLine(p,784,y,1279,y);}
    if(hc[1]>3){Rounded(g,dark?"#15243a":"#f0f3f7",824,112,27,27,8,dark?"#a4cfff44":"#b8c8d8");Text(g,"V",UiBold,dark?"#8fc5ff":"#397bb8",832,118);string brand=Partial("  <p>Valenço Dev</p>",hc[1],"<p>","</p>");Text(g,brand,UiBold,ink,863,118);Text(g,"PROJETOS   SOBRE",UiSmall,dark?"#9caec2":"#718094",1084,121);}
    string headline=Partial("  <h1>Ideias na web.</h1>",hc[2],"<h1>","</h1>");
    if(headline.Length>0){using(var f=new Font("Segoe UI",24+10*styled,FontStyle.Bold,GraphicsUnit.Pixel))Text(g,headline,f,ink,826,263);Text(g,"Sites e ferramentas feitos com cuidado.",UiSmall,dark?"#a7b6c9":"#6f7d8e",828,314);}
    string button=Partial("  <a href=\"#projetos\">Ver projetos</a>",hc[3],">","</a>");if(hc[3]>22){Rounded(g,dark?"#7cbaff":"#4b96d9",826,363,155,42,10);Text(g,button,UiBold,"#071426",846,377);}
    if(htmlProgress>.55f)Text(g,"PYTHON     HTML     CSS     JAVASCRIPT",MonoSmall,dark?"#8ea8c6":"#74879c",828,448);
    if(css&&cssProgress>.2) {Rounded(g,"#14263c",1190,650,44,20,9,"#719bd044");Text(g,"CSS",UiSmall,"#9fcaff",1201,654);}
  }
  static Color Blend(Color a,Color b,float p)=>Color.FromArgb((int)(a.R+(b.R-a.R)*p),(int)(a.G+(b.G-a.G)*p),(int)(a.B+(b.B-a.B)*p));
  static double Ease(double p){p=Math.Max(0,Math.Min(1,p));return p*p*(3-2*p);}
  static void Mouse(Graphics g,double t){
    double x,y;
    if(t<.72){double p=Ease(t/.72);x=125+20*p;y=225-69*p;}
    else if(t<CssStart-.45){double move=Ease((t-.72)/.55);x=145+270*move+Math.Sin(t*1.1)*4;y=156+67*move+Math.Sin(t*.8)*3;}
    else if(t<CssStart+.62){double p=Ease((t-(CssStart-.45))/1.07);x=345+135*p;y=156-96*p;}
    else if(t<DurationValue-1.65){double p=Ease(Math.Min(1,(t-CssStart-.62)/.75));x=480+105*p;y=60+235*p;}
    else {double p=Ease((t-(DurationValue-1.65))/1.65);x=585+316*p;y=295+80*p;}
    bool click=(t>=.62&&t<.81)||(t>=CssStart-.09&&t<CssStart+.13)||(t>=DurationValue-.24&&t<DurationValue+.1);
    if(click){double phase=(t%1);float r=(float)(8+10*Math.Abs(Math.Sin(phase*19)));using(var p=new Pen(Color.FromArgb(80,124,188,255),1.25f))g.DrawEllipse(p,(float)x-r/2,(float)y-r/2,r,r);}
    PointF[] a={new PointF((float)x,(float)y),new PointF((float)x,(float)y+19),new PointF((float)x+5,(float)y+14),new PointF((float)x+9,(float)y+23),new PointF((float)x+13,(float)y+21),new PointF((float)x+9,(float)y+12),new PointF((float)x+17,(float)y+12)};using(var b=new SolidBrush(Color.FromArgb(235,246,250,255)))using(var p=new Pen(Color.FromArgb(220,8,14,24),1.4f)){g.FillPolygon(b,a);g.DrawPolygon(p,a);}
  }  static void Save(Bitmap bmp,string path){ImageCodecInfo enc=null;foreach(var e in ImageCodecInfo.GetImageEncoders())if(e.MimeType=="image/jpeg"){enc=e;break;}using(var ep=new EncoderParameters(1)){ep.Param[0]=new EncoderParameter(Encoder.Quality,90L);bmp.Save(path,enc,ep);}}
  public static void WriteAudio(string path){
    const int rate=44100; int sampleCount=(int)Math.Ceiling((DurationValue+.15)*rate); double[] mix=new double[sampleCount];
    uint random=0x51A7E123; Action<double,double,bool,float> add=(at,frequency,isClick,level)=>{
      int start=(int)(at*rate); int length=(int)((isClick?.048:.018)*rate); double previous=0;
      for(int k=0;k<length&&start+k<sampleCount;k++){
        random=random*1664525+1013904223; double white=((random>>8)/(double)0xFFFFFF)*2-1;
        double clickTwo=isClick&&k>rate*.008 ? .38*Math.Exp(-(k-rate*.008)/(rate*.0035)) : (isClick?1:0);
        double envelope=isClick?Math.Exp(-k/(rate*.012)):Math.Exp(-k/(rate*.0038));
        double snap=(white-previous*.78); previous=white;
        double resonance=Math.Sin(2*Math.PI*(isClick?1850:frequency)*k/rate)*Math.Exp(-k/(rate*(isClick?.006:.002)));
        double wave=(snap*.78+resonance*.22)*envelope*(clickTwo==0?1:clickTwo);
        mix[start+k]+=wave*level;
      }
    };    Action<string[],double[][]> keys=(lines,times)=>{for(int row=0;row<lines.Length;row++)for(int i=0;i<lines[row].Length;i++){char ch=lines[row][i];double freq=1450+((i*37+row*83)%950);float level=ch==' '? .12f : "{}<>/;:=().,".IndexOf(ch)>=0?.32f:.24f;add(times[row][i],freq,false,level);}};
    keys(Html,HtmlTimes);keys(Css,CssTimes);
    add(.68,780,true,.52f);add(CssStart,720,true,.50f);add(DurationValue-.20,690,true,.56f);
    using(var fs=new FileStream(path,FileMode.Create,FileAccess.Write))using(var w=new BinaryWriter(fs)){
      w.Write(System.Text.Encoding.ASCII.GetBytes("RIFF"));w.Write(36+sampleCount*2);w.Write(System.Text.Encoding.ASCII.GetBytes("WAVE"));w.Write(System.Text.Encoding.ASCII.GetBytes("fmt "));w.Write(16);w.Write((short)1);w.Write((short)1);w.Write(rate);w.Write(rate*2);w.Write((short)2);w.Write((short)16);w.Write(System.Text.Encoding.ASCII.GetBytes("data"));w.Write(sampleCount*2);
      foreach(double sample in mix){short value=(short)(Math.Max(-1,Math.Min(1,sample))*32767);w.Write(value);}
    }
  }  public static void Render(string folder){double he,ce;HtmlTimes=Timeline(Html,1.15,out he);CssStart=he+.72;CssTimes=Timeline(Css,CssStart,out ce);DurationValue=ce+1.45;int total=(int)Math.Ceiling(DurationValue*Fps);for(int i=0;i<total;i++){double t=i/(double)Fps;bool css=t>=CssStart;int active;int[] count=Visible(css?Css:Html,css?CssTimes:HtmlTimes,t,out active);double progress=css?TotalCounts(count)/Math.Max(1.0,TotalCharacters(Css)):0;using(var bm=new Bitmap(W,H,PixelFormat.Format24bppRgb))using(var g=Graphics.FromImage(bm)){g.SmoothingMode=SmoothingMode.AntiAlias;g.TextRenderingHint=TextRenderingHint.ClearTypeGridFit;using(var bg=new LinearGradientBrush(new Rectangle(0,0,W,H),C("#080d15"),C("#111a27"),25f))g.FillRectangle(bg,0,0,W,H);using(var glow=new SolidBrush(Color.FromArgb(22,83,143,217)))g.FillEllipse(glow,770,-180,700,600);App(g,css,count,active,t,progress);Save(bm,System.IO.Path.Combine(folder,"frame_"+i.ToString("D4")+".jpg"));}}int end;int[] final=Visible(Css,CssTimes,DurationValue,out end);using(var bm=new Bitmap(W,H,PixelFormat.Format24bppRgb))using(var g=Graphics.FromImage(bm)){g.SmoothingMode=SmoothingMode.AntiAlias;g.TextRenderingHint=TextRenderingHint.ClearTypeGridFit;using(var bg=new LinearGradientBrush(new Rectangle(0,0,W,H),C("#080d15"),C("#111a27"),25f))g.FillRectangle(bg,0,0,W,H);using(var glow=new SolidBrush(Color.FromArgb(22,83,143,217)))g.FillEllipse(glow,770,-180,700,600);App(g,true,final,end,DurationValue,1);Save(bm,System.IO.Path.Combine(folder,"poster.jpg"));}}
}
'@
Add-Type -TypeDefinition $renderer -ReferencedAssemblies System.Drawing.Common, System.Drawing.Primitives, System.Private.Windows.Core, System.Private.Windows.GdiPlus, System.Core
[ValencoMiniSiteVideo]::Render($framesDir)
$audioPath = Join-Path $framesDir 'typing-audio.wav'
[ValencoMiniSiteVideo]::WriteAudio($audioPath)
$videoPath = Join-Path $videoDir 'mini-site-coding.mp4'
$posterPath = Join-Path $videoDir 'mini-site-coding-poster.jpg'
Copy-Item (Join-Path $framesDir 'poster.jpg') $posterPath -Force
& ffmpeg -hide_banner -loglevel error -y -framerate 24 -i (Join-Path $framesDir 'frame_%04d.jpg') -i $audioPath -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart -shortest $videoPath
if ($LASTEXITCODE -ne 0) { throw 'Falha ao codificar o vídeo.' }
$resolvedFrames = (Resolve-Path $framesDir).Path
$tempRoot = [System.IO.Path]::GetFullPath($env:TEMP).TrimEnd('\') + '\'
if ($resolvedFrames.StartsWith($tempRoot, [System.StringComparison]::OrdinalIgnoreCase)) { Remove-Item -LiteralPath $resolvedFrames -Recurse -Force }
Get-Item $videoPath, $posterPath | Select-Object Name, Length









