// ---------- Lanka Dahanam: Hanuman burns Lanka (25 s) ----------
float tailLift=1,cool=0,bound=0,tailFire=1;V lastTip;
V bez(V a,V b,V c,V d,float v){float h=1-v;return a*(h*h*h)+b*(3*h*h*v)+c*(3*h*v*v)+d*(v*v*v);}
M fireM{0xff6a12,0,1.9f},fireY{0xffd36a,0,2.4f},stoneG{0xb5822c,.55f},stoneD{0x4a2a18,.2f},roofG{0xe8b442,.9f};

void flame(V p,float s,int seed,float amt=1){
 if(amt<.02)return;
 s*=amt;
 M fM{0xff6a12,0,1.9f},fY{0xffd36a,0,2.4f};fM.c=mix(fM.c,V{.55,.85,1},cool*.85f);fY.c=mix(fY.c,V{.9,.97,1},cool*.9f);
 V hc=mix(V{1,.38,.06},V{.35,.7,1},cool);
 for(int i=0;i<6;i++){
  float a=i*1.05f+seed,f=t*(7+rnd(seed+i)*4)+i;
  V b=p+V{cosf(a)*s*.22f,0,sinf(a)*s*.22f};
  V tip=b+V{sinf(f)*s*.25f,s*(.9f+.45f*sinf(f*1.3f)+.3f*rnd(seed*7+i)),cosf(f*.8f)*s*.15f};
  path({},b,b+V{0,s*.3f,0},mix(b,tip,.7f)+V{sinf(f+1)*s*.12f,0,0},tip,s*.24f,0,fM,7,7);
 }
 for(int i=0;i<3;i++){
  float f=t*9+i*2.1f+seed;
  V b=p+V{sinf(f)*s*.08f,0,0};
  rod({},b,b+V{sinf(f*1.4f)*s*.1f,s*(.55f+.2f*sinf(f)),0},s*.14f,0,fY,8);
 }
 halo(p+Y*(s*.5f),s*1.6f,hc*(.32f*amt));
 halo(p+Y*(s*.35f),s*.6f,V{1,.72,.32}*(.35f*amt));
 point(p+Y*(s*.6f),s*3.2f,hc*(.55f*amt));
}
void smoke(V p,float s,int seed){
 for(int i=0;i<4;i++){
  float v=fmodf(rnd(seed+i)+t*.12f,1);
  ball({},p+V{sinf(seed+i*2.f)*s*.6f+v*s*.8f,s*(1.2f+v*3.5f),0},V{1,1,1}*(s*(.5f+v*1.1f)),M(0x1d1214),10);
 }
}
void tower(V p,float h,float r,float ignite,int seed){
 float h1=h*.5f,h2=h*.32f,h3=h*.18f;M wall=seed%3?stoneG:M(0xc99a46,.5f);
 rod({},p,p+Y*h1,r*1.15f,r*1.05f,wall,10);ring({},p+Y*h1,r*1.2f,r*1.2f,r*.08f,lightgold,24);
 for(int k=0;k<8;k++){Mat b=ry(k*D/8+seed);V q=p+b.rot({0,h1*.55f,r*1.1f});ball({},q,{r*.16f,r*.3f,r*.08f},M(0xffb050,0,.3f+1.4f*ignite),8);}
 V p2=p+Y*h1;rod({},p2,p2+Y*h2,r*.85f,r*.75f,wall,10);ring({},p2+Y*h2,r*.92f,r*.92f,r*.07f,lightgold,24);
 for(int k=0;k<8;k++){Mat b=ry(k*D/8);rod({},p2+Y*h2+b.rot({0,0,r*.88f}),p2+Y*(h2+r*.35f)+b.rot({0,0,r*.88f}),r*.07f,r*.07f,lightgold,6);}
 V p3=p2+Y*h2;rod({},p3,p3+Y*h3,r*.58f,r*.5f,wall,10);
 V tp=p3+Y*h3;ball({},tp,{r*.68f,r*.62f,r*.68f},roofG,18);
 rod({},tp+Y*(r*.5f),tp+Y*(r*1.9f),r*.13f,0,gold,8);dot({},tp+Y*(r*1.95f),r*.1f,gem);
 if(ignite>.02){
  flame(tp+Y*(r*.3f),r*1.3f,seed,ignite);
  flame(p2+V{r*.6f,h2*.3f,r*.6f},r*.8f,seed+11,sm(.3f,1,ignite));
  flame(p+V{-r*.8f,h1*.7f,r*.7f},r*.7f,seed+23,sm(.55f,1,ignite));
 }
}
float cityStart(int i){return rnd(i*13+5);}
void city(float spread,float baseT,float speed,float y0=-163){
 // ground
 for(int j=0;j<30;j++){
  float z=-2600+j*90;
  mesh({},stoneD,30,1,[&](float a,float b){float x=(a-.5f)*4200,w=z+b*90;return Vert{{x,y0+3*sinf(x*.02f)*cosf(w*.03f),w},Y};});
 }
 for(int i=0;i<46;i++){
  float x=(rnd(i+3)-.5f)*2600,z=-2400+rnd(i+77)*1900,h=260+rnd(i+31)*520,r=38+rnd(i+9)*48;
  float ig=spread<0?1:sat((baseT-(cityStart(i)*spread))*speed);
  tower({x,y0,z},h,r,ig,i);
 }
}
void mace(Mat a){
 rod(a,{0,-34,0},{0,30,0},2.6,2.6,bronze,12);
 for(float y:{-30.f,-12.f,6.f})ring(a,{0,y,0},3.4,3.4,.9,lightgold,16);
 ball(a,{0,46,0},{16,19,16},gold,26);
 for(int i=0;i<8;i++){Mat b=a*tr({0,46,0})*ry(i*D/8);path(b,{0,-17,14},{0,-6,18},{0,6,18},{0,17,14},1.6,1.6,lightgold,8,6);}
 ring(a,{0,30,0},9,9,2.4,gold,22);dot(a,{0,66,0},3.4,gem);
}
// tail from the lower back, curling up behind the head; returns world tip
V tail(Mat a,float sway){
 M fur=skin(8);
 V p0{0,-58,-16},p1{0,-104,-82},p2{10*sway,-20,-150},p3{18*sway,72,-128};
 path(a,p0,p1,p2,p3,4.6,3.4,fur,16,10);
 if(bound>0)for(int i=1;i<9;i++){V q=bez(p0,p1,p2,p3,i/9.f);ball(a,q,{7,7,7},M(0xd8c8a8),10);}
 V q1=p3+V{8*sway,62*tailLift,22},q2=V{30-10*sway,150*tailLift,-40},q3=V{56-24*sway+6*sinf(t*3),168*tailLift-20*(1-tailLift),12};
 path(a,p3,q1,q2,q3,3.4,2.2,fur,14,10);
 ball(a,q3,{5,5,5},M(0x2a1208),10);
 return a.pt(q3);
}
void hanuman(Mat a,float turn,float nod,V left,V right,float anger,float power,float sway,bool withMace=true,float run=0,float bend=0){
 person(a,8,turn,nod,left,right,bend,false,0,anger,power,false,run);
 V tip=tail(a,sway);lastTip=tip;
 flame(tip,34,7,tailFire);flame(tip+V{0,4,0},22,9,tailFire);
 if(bound>0)for(float y:{-18.f,-34.f,-50.f})ring(a,{0,y,0},30,22,2.2f,M(0x8a6a3a),24);
 if(withMace)mace(a*tr(right)*rz(-.25f)*size(.68f));
}
// ---- shots ----
void lanka1(){ // 0-6 s: close on Hanuman, tail ablaze, eyes ignite
 mono=false;
 float v=sm(0,6,u);
 V aim{4,22,0};
 camera(aim+V{60*(1-v),10,330-60*v},aim,215-55*v);
 background(2,372,560,250,1);night=false;
 for(int i=0;i<9;i++){float x=(rnd(i+3)-.5f)*1800;tower({x,-500,-1300-rnd(i)*600},500+rnd(i+5)*400,60,1,i);}
 Mat a=ry(-.18f);tailLift=.5f;
 hanuman(a,-.05f+.12f*v,.06f-.1f*v,{-30,-70,18},{40,14,30},.55f+.4f*v,.6f*sm(2.6f,5.2f,u),sinf(t*1.6f));
 shade();particles(170);
 flash=V{1,.55,.2}*(.75f*sm(5.7f,6,u));
}
void lanka2(){ // 6-12 s: on a rooftop, mace raised, fire spreads over the towers
 mono=false;
 float v=sm(0,6,u),ang=-.75f+1.2f*v;
 V tgt{0,-10,0};
 camera(tgt+V{430*sinf(ang),-150+40*v,430*cosf(ang)},tgt,470-40*v);
 background(2,520,380,190,1);
 city(5,u,1.1f,-760);
 rod({},{0,-760,0},{0,-164,0},92,96,stoneG,14);ring({},{0,-166,0},98,98,4,lightgold,40);
 for(int i=0;i<12;i++){Mat b=ry(i*D/12);rod(b,{0,-164,92},{0,-140,92},3,3,lightgold,8);dot(b,{0,-138,92},4,gold);}
 hanuman(ry(.3f),.18f,-.12f,{-28,-62,22},{40,52+8*sinf(t*2),20},.85f,.4f,sinf(t*2.2f)*1.4f);
 shade();particles(200);
 flash=V{1,.6,.25}*(.6f*sm(5.75f,6,u));
}
V leapPos(float s){ // s in 0..1
 return V{-620+1240*s,120+420*sinf(P*s),-760};
}
void lanka3(){ // 12-18 s: the leap across the city, towers ignite as he passes
 mono=false;
 float s=sm(.2f,5.6f,u);
 V p=leapPos(s);
 camera(V{p.x*.7f,p.y+40,-60},V{p.x,p.y-20,-760},700);
 background(2,700-300*s,300,170,1);
 // towers below the path ignite as he passes over them
 for(int j=0;j<30;j++){float z=-2600+j*90;mesh({},stoneD,30,1,[&](float a,float b){float x=(a-.5f)*4200,w=z+b*90;return Vert{{x,-163,w},Y};});}
 for(int i=0;i<46;i++){
  float x=(rnd(i+3)-.5f)*2600,z=-2400+rnd(i+77)*1900,h=260+rnd(i+31)*520,r=38+rnd(i+9)*48;
  float pass=(x+620)/1240,near=abs(z+760)<500?1.f:.4f;
  float ig=sat((s-pass)*4)*near+ (near<1?sat((s-pass-.2f)*3):0);
  tower({x,-163,z},h,r,sat(ig),i);
 }
 // fire trail from the tail
 for(int k=1;k<14;k++){float q=s-k*.018f;if(q<0)break;V tp=leapPos(q)+V{-30,150,-40};float f=1-k/14.f;halo(tp,40*f+10,V{1,.45,.08}*(.6f*f));halo(tp,14*f+4,V{1,.85,.5}*f);}
 float dir=atan2f(cosf(P*s)*420*P,1240);
 Mat a=tr(p)*rz(-1.05f-.35f*dir)*ry(P/2);
 hanuman(a,.25f,.5f,{-46,-40,-20},{34,58,62},.9f,.4f,1.4f,true,.9f,.35f);
 shade();particles(220);
 flash=V{1,.55,.2}*(.5f*sm(5.8f,6,u));
}
void lanka4(){ // 18-25 s: all Lanka ablaze, Hanuman on the tallest tower
 mono=false;
 float lt=t-18,v=sm(0,7,lt);
 float top=520;
 V tgt{0,top+40-200*v,-900};
 camera(tgt+V{120*sinf(.4f*v-.2f),-40+100*v,760+520*v},tgt,480+760*v);
 background(2,372,300+120*v,230,1);
 city(-1,0,1);
 rod({},{0,-163,-900},{0,top-170,-900},120,92,stoneG,16);
 for(int k=1;k<5;k++)ring({},{0,-163+k*(top-7)/5,-900},124-k*6,124-k*6,6,lightgold,40);
 ring({},{0,top-172,-900},104,104,5,gold,40);
 flame({-90,top-180,-850},70,51,1);flame({95,top-190,-860},60,53,1);
 hanuman(tr({0,top,-900})*ry(-.1f),0,-.15f,{-30,-64,20},{36,70,14},.9f,.55f,sinf(t*2)*1.3f);
 shade();particles(240);
 amount=1-sm(24.25f,25,t);
}
