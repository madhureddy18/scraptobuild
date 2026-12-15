#include <bits/stdc++.h>
using namespace std;
constexpr float P=M_PI,D=2*P;
float sat(float x){return clamp(x,0.f,1.f);}
float sq(float x){return x*x;}
float sm(float a,float b,float t){float r=sat((t-a)/(b-a));return r*r*(3-2*r);}
float ease(float a,float b,float t){float v=1-sat((t-a)/(b-a));return 1-v*v*v;}
float rnd(int i){unsigned a=(unsigned)i*747796405u+2891336453u;a=((a>>((a>>28)+4))^a)*277803737u;a=(a>>22)^a;return float(a&65535)/65536;}
struct V{
 float x=0,y=0,z=0;
 V operator+(V b)const{return {x+b.x,y+b.y,z+b.z};}
 V operator-(V b)const{return {x-b.x,y-b.y,z-b.z};}
 V operator-()const{return {-x,-y,-z};}
 V operator*(float b)const{return {x*b,y*b,z*b};}
 V operator*(V b)const{return {x*b.x,y*b.y,z*b.z};}
 V operator/(float b)const{return *this*(1/b);}
 float dot(V b)const{return x*b.x+y*b.y+z*b.z;}
 V cross(V b)const{return {y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x};}
 float length()const{return sqrtf(dot(*this));}
 V unit()const{return *this/max(length(),1e-9f);}
};
V X{1,0,0},Y{0,1,0},Z{0,0,1},white{1,1,1};
V color(int hex){return V{float((hex>>16)&255),float((hex>>8)&255),float(hex&255)}/255;}
template<class A> A mix(A a,A b,float t){return a+(b-a)*t;}
struct Mat{
 V o{},x=X,y=Y,z=Z;
 V rot(V v)const{return x*v.x+y*v.y+z*v.z;}
 V pt(V p)const{return o+rot(p);}
 Mat operator*(const Mat&m)const{return {pt(m.o),rot(m.x),rot(m.y),rot(m.z)};}
};
Mat tr(V p){return {p};}
Mat rx(float a){float c=cosf(a),s=sinf(a);return {{},X,{0,c,s},{0,-s,c}};}
Mat ry(float a){float c=cosf(a),s=sinf(a);return {{},{c,0,-s},Y,{s,0,c}};}
Mat rz(float a){float c=cosf(a),s=sinf(a);return {{},{c,s,0},{-s,c,0},Z};}
Mat size(float s){return {{},X*s,Y*s,Z*s};}
struct M{V c;float metal=0,glow=0; M(int co=0,float m=0,float g=0):c(color(co)),metal(m),glow(g){}};
M gold(0xfbb13a,.95),bronze(0x994316,.93),lightgold(0xffd873,.88),gem(0xc41420,.78,.17),blue(0x0875e2,.66,.25),silver(0xb3d9ed,.88),hair(0x171121,.22),ink(0x100816),ivory(0xffe7c9,.3),whitehair(0xe6ddd4,.15),crimson(0xaf1220,.09),skyblue(0x0a4e90,.33),saffron(0xf47a19,.11);
unsigned char skies[3][1060][960][3];
struct Vert{V p,n;};
struct Pix{float z;V normal;M mat;};
struct Glow{float x,y,r;V c;float h;};
struct Point{V p,c;float r;};
struct Scene{
 int W,H,begin,end,idx,k=1; float t,u,focal,clipdist,fade=0,scale,base,amount=1;
 V from,right,up,forward,look,lit={-.52,.69,.59},rim{1,.47,.1},amb{.47,.45,.68},flash{};
 float sunX=360,sunY=420,sunR=213,mand=1,skyOffset=0;bool night=false,ground=false,mono=false;
 vector<Pix> pix;vector<V> col;vector<Glow> gls;vector<Point> lights;
 Scene(int frame,int w):W(w),H(w*16/9),begin(0),end(w),idx(frame),t(frame/24.f),u(fmod(t,6.f)),scale(w/720.f),pix(W*H),col(W*H){
  for(auto&a:pix)a.z=1e9;mono=t>=12&&t<36;
 }
 void camera(V a,V b,float height,float roll=0){
  from=a;look=b;forward=(b-a).unit();base=(b-a).length();right=forward.cross(Y).unit();
  right=right*cosf(roll)+right.cross(forward)*sinf(roll);up=right.cross(forward);
  focal=base*H/height;clipdist=height;
 }
 V proj(V p){V a=p-from;float z=a.dot(forward);return {W*.5f+a.dot(right)*focal/z,H*.5f-a.dot(up)*focal/z,z};}
 void tri(Vert a,Vert b,Vert c,M mat){
  V p=a.p,q=b.p,r=c.p;
  if(min({p.z,q.z,r.z})<.12)return;
  int x0=max(begin,int(min({p.x,q.x,r.x}))), x1=min(end-1,int(max({p.x,q.x,r.x})));
  int y0=max(0,int(min({p.y,q.y,r.y}))), y1=min(H-1,int(max({p.y,q.y,r.y})));
  if(x0>x1||y0>y1)return;
  V v=q-p,w=r-p;float det=v.x*w.y-v.y*w.x;
  if(abs(det)<.00004)return;
  float inv=1/det,dx=w.y*inv,dy=-w.x*inv,ex=-v.y*inv,ey=v.x*inv;
  for(int j=y0;j<=y1;j++){
   float s=(x0+.5-p.x)*dx+(j+.5-p.y)*dy,h=(x0+.5-p.x)*ex+(j+.5-p.y)*ey;
   for(int i=x0;i<=x1;i++,s+=dx,h+=ex)if(s>=-.000025&&h>=-.000025&&s+h<=1.000025){
    float z=p.z+v.z*s+w.z*h;Pix &px=pix[j*W+i];if(z<px.z){px={z,a.n*(1-s-h)+b.n*s+c.n*h,mat};}
   }
  }
 }
 template<class F>void mesh(Mat a,M m,int n,int l,F fn){
  Vert vert[2][129];
  for(int j=0;j<=l;j++){
   auto cur=vert[j%2],last=vert[1-j%2];
   for(int i=0;i<=n;i++){
    Vert r=fn(float(i)/n,float(j)/l);cur[i]={proj(a.pt(r.p)),a.rot(r.n)};
    if(i&&j){tri(last[i-1],last[i],cur[i],m);tri(cur[i],cur[i-1],last[i-1],m);}
   }
  }
 }
 void ball(Mat a,V center,V rad,M m,int res=18){
  V cp=proj(a.pt(center));float radius=max({rad.x,rad.y,rad.z})*a.y.length()*focal/max(cp.z,.001f)*1.45;
  if(cp.x+radius<begin||cp.x-radius>end||cp.y+radius<0||cp.y-radius>H)return;
  int n=radius<5?8:radius<17?max(10,res/2):res;
  mesh(a,m,n,n/2+1,[&](float s,float f){float cy=cosf(P*(f-.5f));V p={sinf(s*D)*cy,sinf(P*(f-.5f)),cosf(s*D)*cy};return Vert{center+p*rad,V{p.x/rad.x,p.y/rad.y,p.z/rad.z}.unit()};});
 }
 void dot(Mat a,V c,float r,M m){ball(a,c,{r,r,r},m,14);}
 template<class F>void pipe(Mat a,M m,int n,int l,F fn){
  V e;
  mesh(a,m,n,l,[&](float s,float v){
   auto [p,r]=fn(v);V dir=(fn(min(v+.001f,1.f)).first-fn(max(v-.001f,0.f)).first).unit();
   if(v==0&&s==0)e=dir.cross(abs(dir.z)<.85f?Z:Y).unit();
   if(s==0)e=(e-dir*dir.dot(e)).unit();
   V normal=e*cosf(D*s)+dir.cross(e)*sinf(D*s);
   float slope=(fn(min(v+.001f,1.f)).second-fn(max(v-.001f,0.f)).second)/max(.001f,(fn(min(v+.001f,1.f)).first-fn(max(v-.001f,0.f)).first).length());
   return Vert{p+normal*r,(normal-dir*slope).unit()};
  });
 }
 void rod(Mat a,V b,V c,float r,float rr,M m,int n=12){pipe(a,m,n,1,[&](float v){return pair<V,float>{mix(b,c,v),mix(r,rr,v)};});}
 void path(Mat a,V b,V c,V d,V e,float r,float rr,M m,int l=9,int n=8){
  pipe(a,m,n,l,[&](float v){float h=1-v;return pair<V,float>{b*(h*h*h)+c*(3*h*h*v)+d*(3*h*v*v)+e*(v*v*v),mix(r,rr,v)};});
 }
 void ring(Mat a,V c,float x,float z,float r,M m,int n=40){
  mesh(a,m,n,9,[&](float s,float v){V b={sinf(D*s),0,cosf(D*s)};V no=b*cosf(D*v)+Y*sinf(D*v);return Vert{c+b*V{x,0,z}+no*r,no};});
 }
 void disc(Mat a,V p,float r,M m){
  ball(a,p,{r,r,r*.33f},m);ring(a*tr(p+Z*(r*.14f))*rx(P/2),{},r*.92,r*.92,r*.115,lightgold,24);
 }
 void point(V p,float r,V c){lights.push_back({p,c,r});}
 void glow(float x,float y,float r,V c,float h=1){gls.push_back({x*scale,y*scale,r*scale,c,h});}
 void halo(V p,float r,V c,float h=1){V q=proj(p);if(q.z>0)gls.push_back({q.x,q.y,r*focal/q.z,c,h});}
 void background(int mode,float sx,float sy,float sr,float pattern=1);
 void shade();
 void finish(unsigned char *dest);
 void particles(int count=82);
#include "art.h"
};
float power(float x){x=sat(x);x*=x;x*=x;x*=x;x*=x;return x*x;}
void Scene::background(int mode,float sx,float sy,float sr,float pattern){
 k=mode;sunX=sx;sunY=sy;sunR=sr;mand=pattern;
 rim=k==0?V{.15,.72,1.12}:V{1.18,.53,.16};amb=k==0?V{.33,.51,.77}:V{.53,.38,.48};
 for(int j=0;j<H;j++)for(int i=begin;i<end;i++){
  float x=i/scale,y=j/scale;int ix=clamp(int(245+x*.57+92*sinf(t*.21)+skyOffset),0,959),iy=clamp(int(94+y*.64),0,1059);
  auto sky=skies[k][iy][ix];V c=V{float(sky[0]),float(sky[1]),float(sky[2])}*(1/290.f);
  float dx=x-sx,dy=y-sy,r=sqrtf(dx*dx+dy*dy)/sr;
  if(r<2.8f){
   V sun=k==0?V{.58,.89,1}:V{1,.71,.23};
   c=c+sun*(.46*expf(-r*r*.58f));
   if(r<1)c=mix(c,sun*(1.23f-.21f*dy/sr)+white*.18f,.8f);
   if(pattern>0&&r>=.9&&r<1.64){
    float a=atan2f(dy,dx)+.085*t;float s=abs(sinf(a*12));
    float dist=min({abs(r-1.048f),abs(r-1.08f),abs(r-1.46f),abs(r-1.49f),abs(r-1.38f+.3f*s),abs(r-1.3f+.2f*cosf(a*24)),abs(r-1.24f+.148f*sinf(a*24))});
    c=c+(sun+white)*(.35f*pattern*sat(1.32f-dist*173));
   }
  }
  if(night)c=c*V{.39,.43,.57};
  col[j*W+i]=c;
 }
}
void Scene::shade(){
 V l=lit.unit();float fogDist=clipdist*1.7f;
 for(int j=0;j<H;j++)for(int i=begin;i<end;i++){
  int ix=j*W+i;auto &p=pix[ix];if(p.z>1e7)continue;
  V ray=forward+right*((i-W*.5f)/focal)-up*((j-H*.5f)/focal),pos=from+ray*p.z,eye=(-ray).unit();
  V n=p.normal.unit();if(n.dot(eye)<0)n=-n;
  float ne=sat(eye.dot(n)),nl=n.dot(l),tint=p.mat.metal;
  float ao=0;
  for(int b=0;b<16;b++){
   int d=1+(b/4+1)*(b/4+1)*int(1+scale*.86);
   int dx=roundf(d*cosf(b*2.4)),dy=roundf(d*sinf(b*2.4));
   if(i+dx<begin||i+dx>=end||j+dy<0||j+dy>=H)continue;
   float diff=(p.z-pix[ix+dx+dy*W].z)*focal/p.z;
   if(diff>0&&diff<d*8+38)ao+=sat((diff/d-.34f)*.64f);
  }
  ao=1-.045*ao;
  V h=(eye+l).unit();float spec=power(h.dot(n));
  float fr=sq(1-ne);
  V c=p.mat.c;
  float band=sin(7*(2*ne*n.y-eye.y)+n.x*3.4);
  V illumination=amb*(.71f+.17f*n.y)+V{1,.87,.73}*(.82*sat(nl*.84+.21));
  V out=c*illumination;
  if(tint>0){
   float a=sat(band*2.3f+.15f);
   V metal=c*(.34f+.44f*sat(nl)+.16f*band+.28f*a)+white*(.14f*a*sat(n.y+.27)) + c*amb*(.3f+.34f*n.y);
   out=mix(out,metal,tint);
  }
  out=out*(ao*(.91f+.105f*ne))+V{1,.93,.78}*(spec*(.09f+.72f*tint)+spec*spec*.44f*tint);
  float rimlight=sat((n.x*(sunX-i/scale)+n.y*(j/scale-sunY))*.006f+.52f);
  out=out+(rim*(rimlight*.88f)+V{.16,.25,.39})*(fr*(.87f+.45f*tint)*(pos.y<5?.15f:1.f));
  for(auto lp:lights){
   V d=lp.p-pos;
   float att=sq(sat(1-d.length()/lp.r));
   if(att>0){V to=d.unit();out=out+lp.c*(c*(.27f+.94f*sat(to.dot(n)))+white*(power((to+eye).unit().dot(n))*.88f))*att;}
  }
  out=out+c*p.mat.glow;
  float haze=.8f*sm(.13f*fogDist,1.55f*fogDist,p.z-base);
  col[ix]=mix(out,col[ix]*.88,haze);
 }
}
void Scene::particles(int count){
 for(int b=0;b<count;b++){
  float x=fmodf(rnd(b+951)*1100+(.2f+rnd(16+b))*t*66,900)-90;
  float y=fmodf(9200+rnd(129+b)*1450-t*(23+110*rnd(b*21)),1430)-80;
  float r=.5f+2.6f*sq(rnd(132+b));V c=V{1,.52,.13}*(.48+.45*sin(t*3+b));
  glow(x,y,r*6,c*.44);glow(x,y,r,c*1.52,1.65f);
 }
}
void Scene::finish(unsigned char *dest){
 for(auto g:gls){
  if(g.r<.2)continue;
  float rad=g.r*g.h;
  for(int j=max(0,int(g.y-rad));j<min(H,int(g.y+rad+1));j++){
   float yy=sq((j-g.y)/rad);for(int i=max(0,int(g.x-g.r));i<min(W,int(g.x+g.r+1));i++){
    float v=1-sq((i-g.x)/g.r)-yy;if(v>0)col[j*W+i]=col[j*W+i]+g.c*(v*v*v);
   }
  }
 }
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){
  int n=j*W+i;V c=col[n];
  if(mono){float v=c.dot({.267,.634,.099});c=mix(V{v*.94f,v*.963f,v+.026f},c,.115f+.33f*sat((c.x-1.02f)*2));}
  float vig=1-.16f*sq(.52f*sq(2.f*j/H-1)+.69f*sq(2.f*i/W-1));
  float grain=.017f*(rnd(n+idx*333)-.5f);
  c=(c*vig+white*grain+flash)*amount;
  dest[n*3]=sat(c.x)*255;dest[n*3+1]=sat(c.y)*255;dest[n*3+2]=sat(c.z)*255;
 }
}
