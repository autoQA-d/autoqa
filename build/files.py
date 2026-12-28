import os;os.makedirs('release',exist_ok=True)

import os
from PIL import Image,ImageDraw
stops=[(0,(5,46,34)),(.4,(10,107,72)),(.72,(23,178,106)),(.92,(139,227,107)),(1,(204,245,92))]
im=Image.new('RGB',(164,314));px=im.load()
for y in range(314):
    for x in range(164):
        t=min(1,max(0,(x*.45+y)/(164*.45+314)))
        for (a,c),(b,d) in zip(stops,stops[1:]):
            if a<=t<=b: k=(t-a)/(b-a);px[x,y]=tuple(round(c[i]+(d[i]-c[i])*k) for i in range(3));break
ic=Image.open('app/ui/icon.png').convert('RGBA').resize((76,76),Image.LANCZOS);im.paste(ic,(44,60),ic);im.save('release/side.bmp')
root='dist/AutoQA-win32-x64';inst=[];un=[];dirs=[]
for d,ds,fs in os.walk(root):
    ds.sort();rel=os.path.relpath(d,root).replace('/','\\');rel='' if rel=='.' else '\\'+rel;dirs.append(rel)
    if fs:
        inst.append(f' SetOutPath "$INSTDIR{rel}"')
        for f in sorted(fs): inst.append(f' File "{os.path.join(d,f)}"'.replace('/','\\') if os.name=='nt' else f' File "{os.path.join(d,f)}"');un.append(f' Delete "$INSTDIR{rel}\\{f}"')
un+=[f' RMDir "$INSTDIR{r}"' for r in sorted(dirs,key=len,reverse=True) if r]
open('release/files.nsh','w').write('\n'.join(inst)+'\n SetOutPath "$INSTDIR"\n');open('release/unfiles.nsh','w').write('\n'.join(un)+'\n')
