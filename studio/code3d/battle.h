void wheel(Mat a,int id,float rotation){
 a=a*rz(rotation);
 ring(a*rx(P/2),{},49,49,5.8,bronze,60);
 for(float z:{-4.f,4.f})ring(a*tr(Z*z)*rx(P/2),{},49,49,2,gold,60);
 ring(a*rx(P/2),{},43,43,2.6,lightgold,52);
 for(int j=0;j<16;j++){
  Mat b=a*rz(j*D/16);
  rod(b,Y*9,Y*43,3.1,1.54,gold);
  ball(b,Y*31,{3.22,7,2.64},lightgold);
  dot(b,{0,46,5},1.51,lightgold);
 }
 disc(a,{},15,gold);disc(a,{0,0,6},9,bronze);disc(a,{0,0,8},6,jewel(id));
}
void cart(Mat a,int id,float rotation=0){
 Mat b=a*tr(Y*58);
 rod(b,-Y*6,Y*5,79,83,bronze,38);
 ring(b,{},81,82,4,gold);ring(b,Y*8,83,84,3,lightgold);
 rod(b,Y*7,Y*31,81,84,cloth(id),38);
 ring(b,Y*32,84,84,3.3,gold);
 for(int i=0;i<24;i++){
  Mat m=b*ry(D*i/24);
  disc(m,{0,20,84},8,gold);disc(m,{0,20,86},4,jewel(id));
 }
 for(float s:{-1.f,1.f})wheel(a*tr({0,55,s*87}),id,rotation);
}
void driver(Mat a,float p){
 clothwave(a*tr({-15,0,-10}),cloth(2),88,23);
 legs(a,2,1,true);torso(a,2);
 face(a*tr({0,25,0})*ry(.62+.29*p)*rx(.08-.22*p),2,0,.24,.15);
 arm(a,2,1,{46,-26,6},{64,-41,9});
 arm(a,2,-1,{-19+53*p,-31+25*p,17},{25+47*p,-39+49*p,24},p>.5);
 for(int j=0;j<2;j++)path(a,{64,-41.f-j*3,9},{106,-79,38},{137,-41.f-7*j,13},{186,-122.f-j*3,25},1.04,.61,bronze);
}
void blast(V p,float dt){
 if(dt<0)return;
 float op=expf(-2.36f*dt),r=1-expf(-5.7f*dt);
 V q=proj(p);
 halo(p,359,{1.8f*op,.79f*op,.43f*op});
 halo(p,153,{2*op,2*op,1.89f*op});
 halo(p,630,{2*op,1.83f*op,1.61f*op},.048);
 for(int j=0;j<164;j++){
  float a=rnd(j+757)*D,dist=r*(54+318*rnd(j+452));
  V v=V{sinf(a),cosf(a),rnd(j+43)-.5f}*dist;
  V c=j%3?V{1,.51,.08}:V{.17,.68,1};
  V spot=p+v-Y*(dt*dt*146);
  halo(spot,14,c*(.63*op));
  rod({},spot,spot-v*.071,1.63*op,.24,M(j%3?0xffaf1c:0x30dbff,.1,2));
 }
 for(int j=0;j<3;j++){
  float r0=388*sm(0,.8,dt)*(1-j*.15);
  if(r0>.1)ring(tr(p)*rx(P/2+.3*j)*ry(.39*j),{},r0,r0,2.86*op,M(0xffcd66,0,1.39),84);
 }
 flash=white*(1.12f*sm(.23,0,dt));
}
void fight(){
 if(u<3.44||u>4.94){
  float v=sm(0,2.26,u),dt=u-3.36,p=sm(1.6,3.28,u)*(1-sm(.11,.33,dt));
  V target{-24+24*v,204,0};
  camera({-160+225*v,209-56*v,982},target,1002+82*v,.063-.061*v);
  end=W/2;background(0,123,397,182);begin=W/2;end=W;background(1,605,397,182);begin=0;
  terrain(0);
  for(int id:{0,1}){
   float d=id?-1:1;
   Mat a=tr({-194*d,0,0});
   cart(a,id);
   if(!id)driver(a*tr({42,162,24})*ry(.32)*size(.84),0);
   Mat body=a*tr({-15*d,229,-9})*ry(.078*d);
   body.x=body.x*d;
   archer(body,id,sm(.61,2.87,u),dt,p);
   ball(a,{0,0,66},{87,3,53},M(0x2e171e));
  }
  blast({0,245,17},u-4.64);
 }else{
  float v=sm(3.44,4.65,u);camera({44-155*v,51,492},{0,0,0},325-131*v,.42-.51*v);
  background(2,345,240,132);for(auto &c:col)c=c*.49f;
  if(u<4.64){
   float dist=79*sq(1-v)+25*(1-v);
   for(int id:{0,1})shaft(tr({id?dist:-dist,0,0})*ry(id?P:0)*rx(4*t),id,1);
  }
  blast({},u-4.64);
 }
 shade();particles(120);
}
void mud(float v){
 for(int i=0;i<19;i++){
  float ang=D*i/19;
  V p{0,2,87},d{cosf(ang),0,sinf(ang)};
  for(int j=0;j<6;j++){
   V q=p+d*(v*(18+16*rnd(41*i+j)))+Y*(sin(i+j)*.25)+d.cross(Y)*(v*10*sin(j*16+i));
   rod({},p,q,2.94,2.1,ink);
   rod({},p+Y*2.1,q+Y*2.1,1.4,.53,M(0x9e4715,.08,.4));p=q;
  }
  for(float side:{-1.f,1.f}){
   V pos{side*(34+19*rnd(93+i)),0,92+28*sinf(i*2)};
   ball({},pos,{11,1+v*(11+21*rnd(i+64)),13},M(0x50281c),11);
  }
 }
}
void wheelShot(){
 float v=sm(.18,1.78,u);
 if(u<1.9){
  camera({-83+71*v,65+23*v,251},{-1,48-v*32,90},197-24*v,.068*v);
  background(1,406,323,180);terrain(0);
  cart(tr(-Y*(34*v)),1,.72*v+.056*sin(23*t)*v);mud(v);
 }else if(u<4.72){
  float j=sm(1.88,2.88,u),p=sm(2.86,3.59,u),f=p*(.54+.39*sin(8*u)+.055*sin(58*u));
  camera({-191+107*p,148-71*p,486-87*p},{-54,114-49*p,68},399-113*p,-.064+.12*p);
  background(1,389,312,162);terrain(0);cart(tr({0,-34,0}),1,.71-.035*f);mud(1);
  V pos{-12-108*j+30*p+16*f,202-43*j+75*sinf(j*P)-63*p-13*f,5+106*j};
  Mat a=tr(pos)*ry(.22)*rz(-.15-.77*p-.1*f);
  clothwave(a*tr({-12,0,-8}),crimson,115,31);
  torso(a,1);
  face(a*tr({0,24,0})*ry(.95)*rx(.37),1,.27*f,.9,.12);
  Mat hip=tr(a.pt({0,-61,0}))*rz(.27*p)*tr({0,60,0});
  legs(hip,1,.38*sin(j*P)+.48*p);
  for(float d:{-1.f,1.f}){
   V contact=V{-27+12*d,51+11*d,96}-a.o;
   V handpos=mix(V{d*54,8-31*j,27},V{contact.dot(a.x),contact.dot(a.y),contact.dot(a.z)},p);
   arm(a,1,d,{d*33+22*p,-29+6*d,-6+27*d},handpos);
  }
 }else{
  float v=sm(4.78,5.68,u);camera({63-19*v,16,111},{3,2,5},64-23*v);
  background(1,468,520,175);
  Mat a=ry(.12+.09*v);torso(a*tr({0,-30,0}),1);a=a*rx(.39-.42*v);face(a,1,.32*(1-v),.82-.62*v,v>.61?-1:0);
  flash=V{.107,.104,.111}*v;halo(a.pt({5,1,12}),11,white*(v*.26),.46);
 }
 shade();particles(86);
}
void release(){
 if(u<2.2){
  float p=sm(.37,1.72,u);
  camera({52-37*p,171,292},{7+29*p,173,25},165+70*p,-.04);
  background(0,280,431,196);
  driver(tr({0,162,18})*ry(.16),p);
  cart({},0);
 }else if(u<5.24){
  float v=sm(2.27,4.42,u),dt=u-4.91;
  camera({132-111*v,222,309},{12+29*v,227,6},170+92*v-32*sm(4.37,5.16,u),.1-.19*v);
  background(0,376,444,204);
  Mat a=tr({0,218,0})*ry(.27);
  archer(a,0,v,dt,sm(3.09,4.74,u));
  if(dt>.04)flash=V{.36,.68,1}*(.68*sm(.29,.06,dt));
 }else{
  camera({41,0,177},{0,0,0},144,-.17);
  background(0,350,682,213);
  shaft(tr({-46+157*sm(5.19,5.88,u),0,0})*rx(17*t),0,1);
  flash=white*sm(5.4,5.79,u);
 }
 shade();particles();
}
void queen(Mat a){
 float p=sm(.12,3.53,u);
 V c{3,-25+16*p,32-5*p};
 M silk(0xf0e7d9,.12),grey(0xbab0a9,.17);
 ball(a,{0,-66,0},{26,19,28},silk);ball(a,{0,-71,22},{35,14,37},silk);
 for(int j=-4;j<=4;j++){
  path(a,{j*4.f,-47,10},{j*6.f,-48,37},{j*8.f,-66,50},{j*7.f,-79,50},3.63,5,j%2?silk:ivory);
 }
 mesh(a,silk,56,18,[&](float x,float v){
  float q=x*D,r=16+4*sin(v*P)+v*v*18+sin(q*9)*v*2;
  return Vert{{r*sin(q),1-83*v,r*cos(q)+5*v},{sin(q),.23f,cos(q)}};
 });
 ball(a,{0,-7,0},{25,14,17},silk,32);
 for(int j=0;j<4;j++)path(a,{17,3.f+2*j,2},{21,-9.f-j*4,17},{-22,-21.f-j*6,21},{-22,-45.f-j*3,0},3.3,2.64,j%2?ivory:silk);
 rod(a,{0,-9,0},{0,17,4},9,7,skin(5));
 Mat h=a*tr({0,21-4*p+.34f*sin(11*t),3+5*p})*ry(.26)*rx(.21+.26*p+.031*sin(t*8));
 face(h,5,1,-.46);
 // white sari framing grey hair
 mesh(a*tr({0,21-4*p,3+5*p})*ry(.21),silk,46,28,[&](float s,float v){
  float q=(s-.5)*3.83;
  float r=18.3f+22*v+1.36*sin(s*32+t*2);
  return Vert{{sinf(q)*r,17-107*v,-cosf(q)*r-28*v},{sinf(q),.22f,-cosf(q)}};
 });
 ball(h,{0,13,-4},{18.7,8,17.61},silk,28);
 for(float s:{-1.f,1.f}){
  path(a*tr({0,21-4*p,3+5*p})*ry(.21),{0,17,12},{s*24,17,8},{s*23,-4,11},{s*32,-82,-9},1.61,2.73,ivory,22);
  float l=fmodf(.57f*t+.23f*s+21,1.f);
  V drop={5*s,-.41f-l*10,13.2f-2.9f*l*l};
  ball(h,drop,{.63,1.72,.61},M(0xa8ddff,.53,.28));
  halo(h.pt(drop),2.66,{.33,.29,.24});
 }
 Mat q=a*tr(c)*rz(-.18)*ry(-.39);
 crown(q,1);
 ring(q,{},15.35,15.35,1.6,gold);
 for(float s:{-1.f,1.f}){
  V elbow{s*29,-36,9},w=c+V{s*13,2,9};
  limb(a,{s*19,-3,0},elbow,7.65,6.9,silk);
  limb(a,elbow,w,5.4,3.73,skin(5));
  ball(a,w,{5,5,4},skin(5));
  for(int j=0;j<4;j++)limb(a,w+V{0,float(j*2-3),1},w+V{-s*(7.f+.64f*j),j*2.f-1,6},1.19,.94,skin(5));
 }
}
void endScene(){
 float v=sm(0,5.82,u);
 V a={3,92-6*v,8};
 camera(a+V{51-81*v,7+52*v,175+239*v},a,133+231*v);
 int split=clamp((int)(W*(1.02-.53*sm(1,5,u))),0,W);
 end=split;background(1,133,523+141*v,179,.55);
 if(split<W){
  begin=split;end=W;background(0,605,399,104,.55);begin=0;
  int l=max(0,split-W/8),r=min(W-1,split+W/8);
  for(int j=0;j<H;j++)for(int i=l;i<=r;i++)col[j*W+i]=mix(col[j*W+i],V{.17,.126,.23},.86*sm(W*.124f,0,abs(i-split)));
 }
 lit={-.71,.56,.48};amb={.39,.34,.46};rim={.46,.27,.18};
 terrain(0);ball({}, {0,0,0},{59,2,51},M(0x32141b));
 queen(tr({0,85,0})*ry(.60-.22*v)*size(.96));
 point({35,121,38},95,{.8,.32,.078});
 shade();particles(39);
 flash=white*sm(.63,0,u);amount=sm(6,5.47,u);
}
