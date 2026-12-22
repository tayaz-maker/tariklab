// Ağaç taçları: titrek ızgarada, orman oranına göre; taç = ışıklı küçük kubbe, güneydoğuda gölge. Çıktı: kap (örtme), isik (taç aydınlığı), golge
#include <stdlib.h>
#include <math.h>
#include <string.h>
static inline unsigned hs(unsigned x){x^=x>>16;x*=0x7feb352d;x^=x>>15;x*=0x846ca68b;x^=x>>16;return x;}
static inline float fr(unsigned x){return (hs(x)>>8)*(1.f/16777216.f);}
void agaclar(const float*oran,const float*igne,int W,int H,float ara,float rmin,float rmax,unsigned tohum,float*kap,float*isik,float*golge,int X0,int Y0){
  int i0=(int)(X0/ara)-1,j0=(int)(Y0/ara)-1,gw=(int)((X0+W)/ara)+2,gh=(int)((Y0+H)/ara)+2; if(i0<0)i0=0; if(j0<0)j0=0; float*yuk=calloc((size_t)W*H,sizeof(float));
  for(int j=j0;j<gh;j++)for(int i=i0;i<gw;i++){unsigned k=tohum+j*73856093u+i*19349663u;
    float x=(i+0.15f+0.7f*fr(k)+(j&1)*0.5f)*ara-X0,y=(j+0.15f+0.7f*fr(k+1))*ara-Y0; int X=(int)floorf(x),Y=(int)floorf(y); if(X<4||Y<4||X>=W-4||Y>=H-4)continue;
    float o=oran[(size_t)Y*W+X]; if(fr(k+2)>o*1.12f-0.06f)continue; float ig=igne[(size_t)Y*W+X];
    float r=rmin+(rmax-rmin)*fr(k+3); r*=1-0.18f*ig; float ton=(fr(k+4)-0.5f)*0.22f; int R=(int)(r+1.5f);
    for(int dy=-R;dy<=R;dy++)for(int dx=-R;dx<=R;dx++){float px=X+dx+0.5f-x,py=Y+dy+0.5f-y,d2=(px*px+py*py)/(r*r); size_t q=(size_t)(Y+dy)*W+X+dx;
      if(d2<1.35f){float a=d2<0.7f?1.f:(1.35f-d2)/0.65f; float h=(1-d2*0.6f)*r+fr(k+5)*0.6f; if(h*a>yuk[q]){yuk[q]=h*a; float l=(-px*0.70f-py*0.71f)/r; float v=l*0.52f+0.10f*(1-d2)+ton; kap[q]=a>kap[q]?a:kap[q]; isik[q]=v;}}
      // gölge
      float sx=px-r*0.85f,sy=py-r*0.85f; float s2=(sx*sx+sy*sy)/(r*r); (void)s2;}
    int R2=(int)(r*2+2); for(int dy=-1;dy<=R2;dy++)for(int dx=-1;dx<=R2;dx++){int xx=X+dx,yy=Y+dy;if(xx>=W||yy>=H||xx<0||yy<0)continue;float px=xx+0.5f-x-r*0.75f,py=yy+0.5f-y-r*0.75f,d2=(px*px+py*py)/(r*r); if(d2<1.2f){float a=(d2<0.5f?1.f:(1.2f-d2)/0.7f);size_t q=(size_t)yy*W+xx;if(a>golge[q])golge[q]=a;}}
  } free(yuk);
}
// Tarla yamaları: titrek ızgarada en yakın çekirdek; değer = yamanın tonu (-1..1), kenar = yama sınırına yakınlık
void yamalar(int W,int H,float ara,unsigned tohum,float*ton,float*cizgi,int X0,int Y0){
  for(int y=0;y<H;y++)for(int x=0;x<W;x++){float gx=(x+X0)/ara,gy=(y+Y0)/ara;int i0=(int)gx,j0=(int)gy;float e1=1e9f,e2=1e9f;unsigned b=0;
    for(int j=j0-1;j<=j0+1;j++)for(int i=i0-1;i<=i0+1;i++){unsigned k=tohum+(unsigned)(j+7)*73856093u+(unsigned)(i+7)*19349663u;float px=i+0.1f+0.8f*fr(k)-gx,py=j+0.1f+0.8f*fr(k+1)-gy;float an=fr(k+6)*3.14159f,c=cosf(an),s=sinf(an);float u=fabsf(px*c+py*s)*0.75f,v=fabsf(-px*s+py*c)*1.25f;float d=u>v?u+0.35f*v:v+0.35f*u;if(d<e1){e2=e1;e1=d;b=k;}else if(d<e2)e2=d;}
    size_t q=(size_t)y*W+x; float an=fr(b+6)*3.14159f; ton[q]=(fr(b+3)-0.5f)*2; float f=sinf(((x+X0)*cosf(an)+(y+Y0)*sinf(an))*2.1f); cizgi[q]=f*0.5f*(fr(b+4)>0.45f)-((e2-e1)<0.09f?0.9f:0);}
}
