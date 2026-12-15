// ---------- Lanka Dahanam reel (myth.scale): shots timed to the voice ----------
#include "shots.h"
void street(float y0=-163){
 for(int j=0;j<24;j++){float z=-2200+j*100;mesh({},stoneD,24,1,[&](float a,float b){float x=(a-.5f)*3600,w=z+b*100;return Vert{{x,y0,w},Y};});}
}
void torch(Mat a,V wrist){
 V b=a.pt(wrist);rod({},b-Y*30,b+Y*40,3,3.6f,bronze,8);ring({},b+Y*40,5,5,1.5f,gold,12);flame(b+Y*44,26,int(b.x),1);
}
void rakshasa(Mat a,float lt,int seed){
 V w{40,48+6*sinf(lt*3+seed),24};
 person(a,10,.2f*sinf(lt+seed),-.05f,{-30,-66,16},w,0,false,0,.9f,0);
 torch(a,w);
}
void sh_hook(float lt,float d){u=6*lt/d;lanka1();}
void sh_tie(float lt,float d){
 float v=sm(0,d,lt);night=true;
 camera(V{70*sinf(.6f*v-.3f),10,560-90*v},V{0,-20,0},520-60*v);
 background(2,560,360,150,.6f);
 street();
 for(int i=0;i<9;i++){float x=(i-4)*330+60*rnd(i),z=-650-rnd(i+4)*500;tower({x,-163,z},380+rnd(i+9)*300,60,0,i);}
 bound=1;tailFire=sm(.25f*d,.65f*d,lt);
 hanuman(ry(.05f),.1f*sinf(lt),.1f,{-34,-82,8},{34,-82,8},.6f,0,sinf(lt*1.4f)*.8f,false);
 rakshasa(tr({-200,0,90})*ry(1.1f),lt,1);rakshasa(tr({210,0,60})*ry(-1.1f),lt,2);rakshasa(tr({-90,0,-220})*ry(.4f),lt,3);
 shade();particles(90);
}
void sh_parade(float lt,float d){
 float v=sm(0,d,lt),x=-260+520*v;night=true;
 camera(V{x*.8f-120,-20,520},V{x,-30,0},560);
 background(2,500,340,150,.5f);
 street();
 for(int i=0;i<12;i++){float tx=(i-6)*260+40*rnd(i),z=-520-rnd(i+4)*400;tower({tx,-163,z},380+rnd(i+9)*300,58,0,i);}
 bound=1;tailFire=1;
 float bob=sinf(lt*7)*4;
 hanuman(tr({x,bob,0})*ry(P/2-.25f),-.5f,.1f,{-34,-82,8},{34,-82,8},.7f,0,sinf(lt*2)*1.2f,false,.35f*sinf(lt*7));
 for(int k=0;k<4;k++){float rx2=x-180-k*120,rz=(k%2?110:-120);rakshasa(tr({rx2,sinf(lt*7+k)*3,rz})*ry(P/2-.2f),lt,k+5);}
 shade();particles(110);
}
void sita_scene(float lt,float d,float prayer,float flareAmt,float camIn){
 mono=false;night=false;
 float v=sm(0,d,lt);
 V tgt{0,-30,0};
 camera(tgt+V{-40*(1-v),10,mix(420.f,300.f,camIn*v)},tgt,mix(380.f,250.f,camIn*v));
 background(0,360,470,170,.8f);
 terrain(-163,true);
 for(int i=0;i<40;i++){V p{(rnd(i+5)-.5f)*700,-60+rnd(i+8)*260,-160-rnd(i+2)*260};dot({},p,4+rnd(i)*5,M(0xe0283a,.1f,.5f));}
 person(ry(.15f),9,.05f,.12f,{-5,-10,30},{5,-10,30},0,true,prayer,0,0);
 flame({0,-158,95},22+30*flareAmt,77,1);
 if(flareAmt>.01){halo({0,-120,95},90*flareAmt,V{1,.55,.2}*(.5f*flareAmt));}
 shade();particles(60);
}
void sh_sita1(float lt,float d){sita_scene(lt,d,.75f,0,.6f);}
void sh_sita2(float lt,float d){sita_scene(lt,d,.95f,sm(0,.5f*d,lt),1);}
void sh_cool(float lt,float d){
 float v=sm(0,d,lt);mono=false;
 V aim{24,44,0};
 camera(aim+V{-40+30*v,6,330-40*v},aim,250-30*v);
 background(2,372,560,240,1);night=true;
 for(int i=0;i<7;i++){float x=(rnd(i+3)-.5f)*1800;tower({x,-500,-1300-rnd(i)*600},500+rnd(i+5)*400,60,0,i);}
 cool=sm(.15f*d,.55f*d,lt);tailLift=.5f;bound=1;
 hanuman(ry(-.2f),.15f+.2f*v,-.05f,{-34,-82,8},{34,-82,8},.2f*(1-v),.4f*cool,sinf(t*1.6f),false);
 shade();particles(80);
}
void sh_shrink(float lt,float d){
 float v=sm(0,d,lt);mono=false;night=true;
 float sh=1-.55f*sm(0,.35f*d,lt)+.55f*sm(.55f*d,.8f*d,lt),rise=420*sq(sm(.62f*d,d,lt));
 camera(V{0,10+rise*.8f,470},V{0,-20+rise*.85f,0},420+rise*.5f);
 background(2,540,300,170,.7f);
 street();
 for(int i=0;i<9;i++){float x=(i-4)*330+60*rnd(i),z=-650-rnd(i+4)*500;tower({x,-163,z},380+rnd(i+9)*300,60,0,i);}
 // ropes slip and fall once he shrinks
 float fall=sm(.3f*d,.6f*d,lt);
 if(fall<1)for(float y:{-18.f,-34.f,-50.f})ring({},{0,y-110*fall,0},30*(1-.3f*fall),22,2.2f,M(0x8a6a3a),24);
 bound=0;tailFire=1;cool=0;
 hanuman(tr({0,rise+163*(1-sh)*0,0})*tr({0,-163,0})*size(sh)*tr({0,163,0}),0,-.1f,{-40,-60,20},{40,40,20},.8f,.35f,sinf(lt*2)*1.2f,true,.0f,.2f*sm(.55f*d,.7f*d,lt));
 rakshasa(tr({-220,0,90})*ry(1.1f),lt,1);rakshasa(tr({220,0,60})*ry(-1.1f),lt,2);
 shade();particles(120);
}
void sh_leap(float lt,float d){u=6*lt/d;cool=0;lanka3();}
void sh_palace(float lt,float d){
 float v=sm(0,d,lt);mono=false;
 camera(V{-200+120*v,260-60*v,900-200*v},V{80,260,-900},1300-250*v);
 background(2,380,330,200,1);
 city(-1,0,1);
 // Ravana's palace: a huge tiered tower, fully ablaze
 tower({200,-163,-1100},980,150,1,99);
 flame({60,500,-950},120,91,1);flame({260,420,-930},110,93,1);
 // Vibhishana's palace: silver, untouched
 rod({},{-250,-163,-480},{-250,340,-480},88,80,silver,12);
 ring({},{-250,90,-480},92,92,6,lightgold,30);ring({},{-250,250,-480},86,86,5,lightgold,30);
 ball({},{-250,350,-480},{86,74,86},M(0x8fd3ff,.85f),20);rod({},{-250,400,-480},{-250,520,-480},14,0,silver,8);
 halo({-250,420,-480},150,V{.25,.55,1}*.35f);
 shade();particles(240);
}
void sh_ocean(float lt,float d){
 float v=sm(0,d,lt);mono=false;night=true;
 camera(V{260-80*v,-40,360},V{0,-120,-40},420);
 background(2,560,420,200,.6f);
 // sea
 for(int j=0;j<40;j++){float z=-2600+j*80;mesh({},M(0x0b2e55,.5f),40,1,[&](float a,float b){float x=(a-.5f)*4000,w=z+b*80;float y=-175+4*sinf(x*.02f+t*2)*cosf(w*.03f-t);return Vert{{x,y,w},V{.15f*cosf(x*.02f+t*2),1,.1f*sinf(w*.03f)}.unit()};});}
 for(int i=0;i<10;i++){float x=(rnd(i+3)-.5f)*3000;tower({x,-175,-2300-rnd(i)*300},500+rnd(i+5)*500,70,1,i);}
 // rock
 tailFire=1-sm(.1f*d,.45f*d,lt);
 tailLift=.55f;hanuman(tr({0,-40,0})*ry(-1.2f),-.3f,.35f,{-40,-60,30},{40,-40,30},.1f,0,sinf(lt)*.6f,true,0,0);
 float st=sm(.1f*d,.5f*d,lt);
 for(int i=0;i<14;i++){float q=fmodf(rnd(i)+lt*.35f,1);V p=lastTip+V{20*sinf(i*1.7f),q*200,15*cosf(i*2.3f)};halo(p,(20+q*60)*st,V{.75,.78,.82}*(.25f*(1-q)*st));}
 shade();particles(80);
}
void sh_worry(float lt,float d){
 float v=sm(0,d,lt);mono=false;
 V aim{4,30,0};
 camera(aim+V{50-30*v,-6,230-30*v},aim,150-20*v);
 background(2,330,600,260,.5f);night=true;
 for(int i=0;i<9;i++){float x=(rnd(i+3)-.5f)*1800;tower({x,-600,-1500-rnd(i)*600},600+rnd(i+5)*400,60,1,i);}
 tailFire=0;
 person(ry(-.35f),8,-.35f+.1f*sinf(lt*2),.22f,{-30,-70,18},{30,-70,18},0,false,0,0,0);
 tail(ry(-.35f),.3f);
 shade();particles(150);
}
void sh_safe(float lt,float d){
 float v=sm(0,d,lt);mono=false;night=false;
 camera(V{30,0,300+260*v},V{0,-20,0},260+340*v);
 background(0,520,480,140,.7f);
 terrain(-163,true);
 for(int i=0;i<40;i++){V p{(rnd(i+5)-.5f)*700,-60+rnd(i+8)*260,-160-rnd(i+2)*260};dot({},p,4+rnd(i)*5,M(0xe0283a,.1f,.5f));}
 for(int i=0;i<6;i++)glow(80+i*120,900+40*sinf(i),220,V{1,.4,.08}*.22f,.4f);
 person(ry(.1f),9,.15f,.02f,{-5,-10,30},{5,-10,30},0,true,0,0,0);
 shade();particles(40);
}
void sh_final(float lt,float d){
 float u2=6*lt/d;mono=false;
 for(int side=0;side<2;side++){
  float s=side?-1:1;begin=side?W/2:0;end=side?W:W/2;
  float r=sm(.3f,4.6f,u2);
  V aim={s*(16.f+4*r),30,4};
  camera(aim+V{9*s*(1-r),0,128},aim,124-u2*5);
  background(side?0:2,360,438,266);
  Mat a=ry(.58f*s);int id=side?9:8;
  torso(a,id);face(a*tr({0,25,0})*ry(s*(r*.85f-.48f)),id,side?.3f:0,0,side?0:.4f);
  if(!side){cool=1;flame(a.pt({60,70,-10}),30,3,1);}
  shade();lights.clear();
 }
 begin=0;end=W;particles(120);
 amount=1-sm(d-.6f,d,lt);
}
void movie(){
 mono=false;
 for(int k=0;k<NS;k++)if(t<SE[k]||k==NS-1){
  float lt=t-SB[k],d=SE[k]-SB[k];
  switch(SID[k]){
   case 0:sh_hook(lt,d);break;case 1:sh_tie(lt,d);break;case 2:sh_parade(lt,d);break;
   case 3:sh_sita1(lt,d);break;case 4:sh_sita2(lt,d);break;case 5:sh_cool(lt,d);break;
   case 6:sh_shrink(lt,d);break;case 7:sh_leap(lt,d);break;case 8:sh_palace(lt,d);break;
   case 9:sh_ocean(lt,d);break;case 10:sh_worry(lt,d);break;case 11:sh_safe(lt,d);break;
   default:sh_final(lt,d);
  }
  return;
 }
}
