#!/bin/bash
# usage: build.sh <folder with the LiveSplit dlls> <out.exe>
D=$(dirname $(readlink -f $0)); R=$1; A=/usr/lib/mono/4.8-api
dotnet $(ls -d /usr/lib/dotnet/sdk/*/Roslyn/bincore/csc.dll | tail -1) -nologo -noconfig -nostdlib -o+ -langversion:9 -target:winexe -platform:anycpu -nowarn:1685,1701 $([ -f $D/paceline.ico ] && echo -win32icon:$D/paceline.ico) -out:$2 -r:$A/mscorlib.dll -r:$A/System.dll -r:$A/System.Core.dll -r:$A/System.Drawing.dll -r:$A/System.Windows.Forms.dll -r:$A/System.Xml.dll -r:$A/System.Security.dll -r:$A/System.Web.dll -r:$A/System.Web.Extensions.dll -r:$A/Facades/netstandard.dll -r:"$R/LiveSplit.Core.dll" -r:"$R/UpdateManager.dll" -r:"$R/SpeedrunComSharp.dll" -r:"$R/Microsoft.Web.WebView2.Core.dll" -r:"$R/Microsoft.Web.WebView2.WinForms.dll" $D/src/*.cs
