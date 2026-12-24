// Le dessin d'accueil : un foyer de pierre, son gril et une table dressée, calculés par la carte graphique.
// La scène immobile est rendue une fois dans une texture (relief, ombres, verre) ; seules la braise, les flammes
// et la bougie sont recalculées à chaque image. Sans WebGL, l'image fixe posée en fond par la feuille de style suffit.
const COMMUN = `precision highp float;uniform vec2 r;uniform vec3 k;uniform float t;
const float D=1.2,OEIL=.88,LIT=.30,FOND=.62,TABLE=.40,BORD=-.36;const vec3 MECHE=vec3(-.235,.497,-.42);
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=mat2(1.62,1.22,-1.22,1.62)*p+17.;a*=.5;}return s;}
float ouv(vec2 p){return max(max(abs(p.x)-.40,LIT-p.y),length(p+vec2(0.,.07))-.85);}
vec3 feu(float k){k=max(k,0.);return vec3(2.5,.36,.030)*k*k+vec3(1.4,1.0,.22)*k*k*k*k;}
void rayon(vec2 px,out vec3 o,out vec3 d){vec2 q=(px-k.xy)/k.z;o=vec3(0.,OEIL,-D);d=normalize(vec3(q.x,q.y-OEIL,D));}
`;
const SCENE = COMMUN + `uniform vec2 dec;
float cap(vec3 p,vec3 a,vec3 b,float e){p-=a;b-=a;return length(p-b*clamp(dot(p,b)/dot(b,b),0.,1.))-e;}
float cyl(vec3 p,float a,float b,float e){vec2 d=vec2(length(p.xz)-a,abs(p.y)-b)+e;return min(max(d.x,d.y),0.)+length(max(d,0.))-e;}
float boite(vec3 p,vec3 b,float e){vec3 q=abs(p)-b+e;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-e;}
vec2 U(vec2 a,float d,float m){return d<a.x?vec2(d,m):a;}
vec2 objets(vec3 p){
  vec2 s=vec2(boite(p-vec3(0.,.281,-.03),vec3(.50,.019,.06),.007)+.0012*n(p.xz*60.),5.);vec3 q;
  if(p.z>-.1){
    float g=max(length(vec2(mod(p.x+.0175,.035)-.0175,p.y-.455))-.0038,max(abs(p.x)-.345,abs(p.z-.29)-.23));
    g=min(g,min(cap(p,vec3(-.35,.455,.06),vec3(.35,.455,.06),.0075),cap(p,vec3(-.35,.455,.52),vec3(.35,.455,.52),.0075)));
    g=min(g,max(length(vec2(abs(p.x)-.352,p.z-.29))-.0055,.455-p.y));s=U(s,g,1.);
    q=p-vec3(-.17,.46,.27);float c=cyl(q-vec3(0.,.047,0.),.098,.045,.020);
    c=min(c,(length((q-vec3(0.,.092,0.))/vec3(.101,.027,.101))-1.)*.027);c=min(c,cyl(q-vec3(0.,.127,0.),.017,.007,.005));
    c=min(c,boite(vec3(abs(q.x)-.108,q.y-.074,q.z),vec3(.017,.006,.028),.005));s=U(s,c,2.);
    q=p-vec3(.075,.510,.24);q.xz=mat2(.96,-.28,.28,.96)*q.xz;float fil=abs(mod(q.x+.025+.004*q.y/.05,.05)-.025);
    s=U(s,(length(vec2(max(abs(q.x)-.058,0.),length(q.yz*vec2(1.12,1.))))-.049-.004*smoothstep(.0,.020,fil)-.004*n(q.xz*30.+q.y*20.))*.8,fil<.0012?12.:3.);
    for(int i=0;i<4;i++){float e=float(i);q=p-vec3(.205+.037*e,.474,.13+.02*mod(e,2.));q.x-=q.z*(.10-.05*e);float l=clamp(q.z/.26,0.,1.);s=U(s,(length(vec3(q.x,q.y,q.z-l*.26))-.0035-.0135*pow(l,.65)-.0004*sin(q.z*150.+e*2.))*.8,4.);s=U(s,min(cap(q,vec3(0.,0.,.27),vec3(.006,.012,.325),.0035),cap(q,vec3(0.,0.,.27),vec3(-.008,.006,.32),.003)),13.);}
    s=U(s,min(cap(p,vec3(-.27,.325,.49),vec3(.04,.350,.55),.030),cap(p,vec3(-.03,.332,.53),vec3(.28,.352,.47),.026))+.006*n(vec2(p.x*20.,p.y*70.)),11.);
  }else{
    s=U(s,max(-.08-p.z,0.)+.03,0.);
    q=p-vec3(-.015,TABLE,-.45);float e=length(q.xz);s=U(s,max(abs(q.y-.005-.010*smoothstep(.040,.064,e))-.0016,e-.064)*.7,6.);
    vec3 b=q-vec3(.0,.013,.002);b.xz=mat2(.94,.34,-.34,.94)*b.xz;b.y-=.0014*sin(b.z*70.+1.);s=U(s,min(boite(b,vec3(.023,.0035,.046),.0028),boite(b-vec3(-.006,.0055,.0),vec3(.017,.0028,.046),.0024))*.8,7.);
    b=q-vec3(.088,.003,.0);s=U(s,min(boite(b-vec3(0.,0.,-.026),vec3(.0032,.0018,.030),.0016),boite(b-vec3(.001,0.,.030),vec3(.0052*smoothstep(.066,.040,b.z)+.0008,.0009,.034),.0006)),8.);
    b=q-vec3(-.086,.003,.0);float dent=max(boite(b-vec3(0.,.001,.038),vec3(.0068,.0009,.021),.0008),b.z>.034?.0011-abs(mod(b.x+.0023,.0046)-.0023):-1.);
    s=U(s,min(boite(b-vec3(0.,0.,-.020),vec3(.0028,.0015,.040),.0014),dent),8.);
    b=p-vec3(MECHE.x,TABLE,MECHE.z);s=U(s,cyl(b-vec3(0.,.045,0.),.0115,.045,.002),9.);
    s=U(s,min(cyl(b-vec3(0.,.003,0.),.036,.003,.002),cyl(b-vec3(0.,.010,0.),.016,.009,.003)),10.);
  }
  return s;}
vec3 normale(vec3 p){vec3 a=vec3(0.);for(int i=0;i<4;i++){vec3 e=(i==0?vec3(1,-1,-1):i==1?vec3(-1,-1,1):i==2?vec3(-1,1,-1):vec3(1));a+=e*objets(p+e*.0007).x;}return normalize(a);}
float ombre(vec3 p,vec3 l){vec3 d=l-p;float m=length(d),x=.006,s=1.;d/=m;for(int i=0;i<26;i++){float e=objets(p+d*x).x;s=min(s,14.*e/x);x+=clamp(e,.006,.06);if(s<.01||x>m)break;}return clamp(s,0.,1.);}
// Ce que voit un reflet qui part vers le foyer.
vec3 lueur(vec3 o,vec3 d,float flou){if(d.z<.02)return vec3(0.);vec3 q=o+d*(-o.z/d.z);return vec3(1.7,.40,.06)*smoothstep(flou,-flou,ouv(q.xy))*(.12+1.5*exp(-max(q.y-.34,0.)*6.));}
// Lumière du foyer à travers son ouverture, avec ombre portée ; lumière de la bougie.
vec3 foyer(vec3 p,vec3 nn){vec3 s=vec3(0.);for(int i=0;i<2;i++){vec3 l=vec3(i==0?-.2:.2,.53,.2),d=l-p;float m=dot(d,d);vec2 q=p.xy+d.xy*(-p.z/d.z);
    float v=smoothstep(.03,-.12,ouv(q))*max(dot(nn,d)/sqrt(m)*.85+.15,0.);if(v>.001)v*=ombre(p+nn*.002,l);s+=vec3(1.9,.55,.12)*v*.40/(m+.12);}return s;}
vec3 bougie(vec3 p,vec3 nn){vec3 d=MECHE+vec3(0.,.012,0.)-p;float m=dot(d,d);return vec3(1.4,.70,.24)*max(dot(nn,d)/sqrt(m)*.9+.1,0.)*.0125/(m+.004);}
// Maçonnerie : distance au joint et numéro de la pierre.
vec2 pierre(vec2 p){float R=length(p+vec2(0.,.07)),a=atan(p.x,p.y+.07)/.0754+.5;if(R>.85&&R<.957&&abs(a-.5)<6.5)return vec2(min(min(fract(a),1.-fract(a))*.0754*R,min(R-.85+.02,.957-R)),floor(a)+50.);
  float y=p.y/.079+.18*n(vec2(p.x*3.,1.)),i=floor(y),l=.12+.08*h(vec2(i,5.)),x=p.x/l+7.*h(vec2(i,3.))+.12*n(p*14.);return vec2(min(min(fract(x),1.-fract(x))*l,min(fract(y),1.-fract(y))*.079),floor(x)+i*31.);}
float relief(vec2 p){vec2 s=pierre(p);return smoothstep(.0,.012,s.x+(n(p*26.)-.5)*.006)*(.008+.005*h(vec2(s.y,2.)))+.010*fbm(p*9.+s.y)+.0035*fbm(p*46.);}
vec3 mur(vec3 p){vec2 e=vec2(.0018,0.);float a=relief(p.xy);vec2 g=vec2(relief(p.xy+e)-a,relief(p.xy+e.yx)-a)/e.x;vec3 nn=normalize(vec3(-g*1.1,-1.));vec2 s=pierre(p.xy);
  vec3 ton=mix(vec3(.30,.235,.175),vec3(.20,.18,.16),h(vec2(s.y,9.)))*(.55+.6*fbm(p.xy*7.+s.y))*mix(.62,1.,smoothstep(-1.1,-.35,p.x))*mix(.45,1.,smoothstep(-.001,.009,s.x));
  vec3 l=vec3(0.,.24,-.34)-p;float m=dot(l,l);vec3 c=vec3(1.5,.43,.09)*max(dot(nn,l)/sqrt(m),0.)*.10/(m+.03)*mix(.25,1.,smoothstep(1.35,.1,length(p.xy-vec2(.1,.4))));
  c+=bougie(p,nn);c+=vec3(1.6,.42,.07)*exp(-max(ouv(p.xy),0.)*70.)*.30*max(.4+.6*nn.y*sign(.5-p.y),.2);
  // Un reste de nuit bleue, venu de la fenêtre.
  c+=vec3(.028,.046,.085)*max(dot(nn,normalize(vec3(-.75,.45,-.5))),0.)*smoothstep(-.35,-1.2,p.x);return ton*(c+vec3(.0045,.004,.005));}
vec3 brique(vec2 q,float y){float i=floor(y/.030),x=q.x/.078+.5*mod(i,2.);float j=min(min(fract(x),1.-fract(x))*.078,min(fract(y/.030),1.-fract(y/.030))*.030);
  return mix(vec3(.05,.035,.028),vec3(.15,.066,.040)*(.45+.8*h(vec2(floor(x),i))),smoothstep(.001,.004,j))*(.5+.8*fbm(vec2(q.x,y)*30.));}
vec4 scene(vec3 o,vec3 d){
  float tw=-o.z/d.z,tt=d.y<0.?(TABLE-o.y)/d.y:9.;vec3 p=o+d*tw,c=vec3(0.),q=vec3(0.,1.,0.),alb=vec3(0.);int quoi=0;float tm=tw,br=0.;
  if(o.z<BORD&&tt<tw&&(o+d*tt).z<BORD){quoi=1;tm=tt;}
  else if(ouv(p.xy)<0.){quoi=2;float tf=d.y<0.?(LIT-o.y)/d.y:9.,tb=(FOND-o.z)/d.z,ts=abs(d.x)>.0001?((d.x>0.?.40:-.40)-o.x)/d.x:9.;tm=min(tf,min(tb,ts));}
  float x=.02,m=0.;for(int i=0;i<150;i++){vec2 e=objets(o+d*x);if(e.x<.0005){m=e.y;break;}x+=e.x*.85;if(x>tm)break;}
  vec3 vb;
  if(m>.5){p=o+d*x;q=normale(p);
    if(p.z>-.02&&m!=5.){
      // Objets du foyer : éclairés par-dessous et par l'arrière.
      vec3 f=reflect(d,q);float fr=pow(1.-max(-dot(d,q),0.),4.),bas=.5-.5*q.y,ar=max(q.z,0.);vec3 l=vec3(1.9,.50,.09)*(bas*bas*.75+ar*.38+.030)+vec3(1.4,.66,.24)*pow(max(q.y*.5-q.z*.7,0.),2.)*.10;alb=vec3(.07);
      if(m==2.){alb=vec3(.030,.029,.031);bas*=.8;}if(m==3.)alb=mix(vec3(.46,.17,.065),vec3(.10,.036,.016),smoothstep(.40,.62,fbm(p.xz*38.+p.y*30.)));if(m==12.)alb=vec3(.42,.34,.24);
      if(m==4.)alb=mix(vec3(.70,.21,.022),vec3(.10,.035,.012),smoothstep(.46,.70,fbm(vec2(p.x*40.,p.z*16.)))*.85);if(m==13.)alb=vec3(.14,.24,.05);if(m==11.)alb=vec3(.05,.035,.028);
      c=alb*l*2.5;br=m==3.?.30:m==2.?.62:m==1.?.45:.12;c+=vec3(1.9,.52,.09)*br*(.04+fr)*smoothstep(-.1,.7,f.z*.6-f.y*.5);
      if(m==3.)c+=vec3(1.,.62,.3)*.05*pow(max(q.y*.75-q.z*.66,0.),14.);if(m==2.)c+=vec3(1.,.6,.3)*.045*pow(max(q.y*.7-q.z*.7,0.),22.);
      if(m==11.)c+=feu(smoothstep(.62,.42,fbm(vec2(p.x*26.,p.y*60.+p.z*30.)))*(.5+.4*bas));
      return vec4(c,0.);
    }
    alb=vec3(.25,.21,.17)*(.6+.7*fbm(p.xz*40.+p.y*40.));br=.02;
    if(m==6.){alb=vec3(.88,.84,.78);br=.35;}if(m==7.){alb=vec3(.92,.85,.74)*(.94+.1*n(p.xz*900.));br=0.;}if(m==8.){alb=vec3(.12,.11,.10);br=1.3;}if(m==9.){alb=vec3(.72,.62,.46);br=.1;}if(m==10.){alb=vec3(.16,.10,.05);br=.7;}
  }else if(quoi==1){p=o+d*tt;float l=p.z/.074,i=floor(l),v=fbm(vec2(p.x*4.+i*9.,p.z*70.)),w=fbm(vec2(p.x*22.+i*5.,p.z*200.));q=normalize(vec3((w-.5)*.06,1.,(v-.5)*.09));
    alb=mix(vec3(.095,.043,.020),vec3(.25,.125,.058),v)*(.7+.5*h(vec2(i,4.)))*(.25+.75*smoothstep(.0,.02,min(fract(l),1.-fract(l))));br=.5+v;
  }else if(quoi==2){p=o+d*tm;float y=p.y-LIT;if(y<.002)return vec4(0.,0.,0.,1.);bool fond=p.z>FOND-.002;
    float e=fond?.5*(1.-y/sqrt(y*y+.24)):.5*(1.-y/sqrt(y*y+.13))*(.30+1.2*p.z);return vec4(brique(vec2(fond?p.x:p.z,0.),p.y)*vec3(2.2,.50,.07)*e*2.3*mix(1.,.14,smoothstep(.02,.40,y)),1.);
  }else return vec4(mur(p),0.);
  // Table, couvert et tablette de pierre.
  vec3 f=reflect(d,q);float fr=pow(1.-max(-dot(d,q),0.),4.);c=alb*(foyer(p,q)+bougie(p,q)+vec3(.006,.0065,.008));
  vb=normalize(MECHE+vec3(0.,.012,0.)-p);
  if(m<.5){c+=lueur(p,f,.34)*(.035+.35*fr)*br+vec3(1.5,.8,.3)*pow(max(dot(f,vb),0.),36.)*.16+vec3(1.,.4,.1)*.10*smoothstep(.010,.0,abs(p.z-BORD+.004))*exp(-p.x*p.x*3.);return vec4(c,0.);}
  if(m==5.)c+=alb*vec3(1.9,.46,.07)*.55*smoothstep(-.10,.01,p.z)*max(q.y,.15);
  c+=lueur(p,f,.10)*br*(.10+.9*fr)+vec3(1.5,.8,.3)*br*pow(max(dot(f,vb),0.),60.)*.5;
  if(m==9.){float g=smoothstep(.050,.0,MECHE.y-.008-p.y);c+=vec3(1.5,.62,.17)*(.05+.85*g*g);}
  return vec4(c,0.);}
// Le verre : contour de révolution, vin blanc qui renverse l'image du foyer comme une lentille.
const vec3 PV=vec3(.150,TABLE,-.41);const float NIV=.112;
float R(float y){float s=(y-.068)/.097;if(y<.066)return max(.0034,.037-.0336*smoothstep(.0,.012,y)-y*.02);return s<.5?.0445*sqrt(max(1.-pow(1.-s/.5,2.),.006)):.0445-.0125*pow((s-.5)/.5,1.7);}
float verre(vec3 q){return max((length(q.xz)-R(clamp(q.y,0.,.165)))*.45,max(-q.y,q.y-.165));}
void main(){
  vec3 o,d;rayon(gl_FragCoord.xy+dec,o,d);vec3 teinte=vec3(1.),plus=vec3(0.);float net=1.;
  vec3 w=o-PV-vec3(0.,.083,0.);float b=dot(w,d),q=b*b-dot(w,w)+.0092;
  if(q>0.){float x=-b-sqrt(q),fin=-b+sqrt(q);bool ok=false;for(int i=0;i<70;i++){float e=verre(o+d*x-PV);if(e<.0002){ok=true;break;}x+=max(e,.0003);if(x>fin)break;}
    if(ok){net=0.;vec3 p=o+d*x,g=p-PV;vec3 nn=normalize(vec3(g.xz/max(length(g.xz),.0001),-(R(g.y+.0008)-R(g.y-.0008))/.0016)).xzy;
      float cs=max(-dot(d,nn),0.),fr=.03+.75*pow(1.-cs,3.5);plus+=lueur(p,reflect(d,nn),.04)*fr*1.3;vec3 vb=normalize(MECHE+vec3(0.,.012,0.)-p);plus+=vec3(1.8,1.1,.5)*pow(max(dot(reflect(d,nn),vb),0.),220.)*1.3;
      vec3 m=vec3(-nn.x,nn.y,-nn.z);plus+=lueur(p,reflect(d,m),.05)*.05;teinte*=1.-.40*pow(1.-cs,2.5);plus+=vec3(1.5,.62,.16)*(.10*smoothstep(.1625,.1645,g.y)+.030*pow(1.-cs,3.)+(g.y<.068&&g.y>.006?.10*smoothstep(.35,.9,abs(nn.x)):0.));
      if(g.y>.070){vec3 a=d;bool vin=g.y<NIV;
        if(!vin){float s=(NIV-g.y)/d.y;vec3 u=g+d*s;if(d.y<0.&&length(u.xz)<R(NIV)-.001){vin=true;g=u;nn=vec3(0.,1.,0.);plus+=lueur(u+PV,reflect(d,nn),.10)*.16;float bd=smoothstep(.006,.0,R(NIV)-length(u.xz));plus+=vec3(1.4,.62,.12)*bd*.12;}}
        if(vin){a=refract(d,nn,.75);vec3 ce=vec3(0.,.100,0.),z=g-ce;float bb=dot(z,a),s=-bb+sqrt(max(bb*bb-dot(z,z)+.0445*.0445,0.));vec3 u=g+a*s,n2=normalize(u-ce);vec3 s2=refract(a,-n2,1.33);d=dot(s2,s2)<.1?reflect(a,-n2):s2;o=u+PV;teinte*=vec3(1.,.80,.36)*1.15;plus+=vec3(.9,.42,.06)*.045;if(d.z<.05)d=normalize(vec3(d.xy,.05));}
      }}}
  vec4 s=scene(o,d);vec3 c=s.rgb;
  if(net<.5&&s.a>.5){vec3 q=o+d*((LIT-o.y)/d.y);if(d.y<0.&&q.z<FOND&&abs(q.x)<.4)c=feu(.12+.95*smoothstep(.41,.2,abs(q.x))*pow(fbm(q.xz*31.),1.4));else c+=vec3(1.2,.30,.04)*.35;}
  c=c*teinte+plus;gl_FragColor=vec4(pow(clamp(c*.5,0.,1.),vec3(.4545))+(h(gl_FragCoord.xy+dec*9.)-.5)*.008,s.a*net);
}`;
const VIE = COMMUN + `uniform sampler2D fond;
// Morceaux de charbon : écart au voisin, centre relatif, numéro.
vec4 morceaux(vec2 p,out float bord){vec2 c=floor(p),f=fract(p),id=c,v=vec2(0.);float a1=9.,a2=9.;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=vec2(float(i),float(j)),q=o+vec2(h(c+o),h(c+o+7.7))*.95-f;float d=dot(q,q);if(d<a1){a2=a1;a1=d;id=c+o;v=q;}else if(d<a2)a2=d;}
  bord=sqrt(a2)-sqrt(a1);return vec4(v,h(id),h(id+3.));}
vec3 braise(vec2 g,float t){
  float rive=smoothstep(.41,.22,abs(g.x))*smoothstep(-.03,.15,g.y),chaud=(.12+.88*smoothstep(.33,.64,fbm(g*5.5+vec2(-t*.045,t*.03))))*(.25+.75*rive),b1,b2;
  // Un lit de petites braises, chacune à sa température.
  vec2 p=g*vec2(47.,50.);p+=.6*vec2(n(p*.7),n(p*.7+9.));vec4 m=morceaux(p,b1);float gr=fbm(p*1.3+m.z*30.),vie=.5+.5*sin(t*.6+m.z*40.);
  float lum=clamp(.55-m.y*.9-m.x*.25+(gr-.5)*.8,0.,1.),corps=smoothstep(.0,.30,b1),k=chaud*(.42+.62*m.w+.20*vie)*(.60+.75*gr);
  vec3 c=mix(vec3(.02,.013,.010),vec3(.15,.125,.11),smoothstep(.35,.65,gr)*step(.62,m.z))*lum*lum*(.35+.5*chaud)*corps+feu(k*mix(.80,1.,corps*lum)*.98);
  // De plus gros charbons posés dessus, fendus par la chaleur et couverts de cendre.
  vec2 q=g*vec2(17.,19.)+3.7;q+=.5*vec2(n(q*1.7),n(q*1.7+5.));vec4 w=morceaux(q,b2);if(w.z>.66){
    float bloc=smoothstep(.10,.17,b2+(gr-.5)*.06),g2=fbm(q*3.1+w.w*20.),l2=clamp(.62-w.y*1.15-w.x*.3+(g2-.5)*.9,0.,1.),fente=pow(1.-abs(2.*fbm(q*2.3+w.z*9.)-1.),9.);
    vec3 d=mix(vec3(.016,.011,.009),vec3(.23,.20,.18),smoothstep(.42,.70,g2+.15*l2))*l2*l2*(.40+.55*chaud)+feu(fente*chaud*(.75+.2*vie))+feu((1.-smoothstep(.12,.30,b2))*chaud*.62);
    c=mix(c*(.35+.65*smoothstep(.0,.10,b2)),d,bloc);}
  return c;}
void main(){
  vec4 s=texture2D(fond,gl_FragCoord.xy/r);vec3 o,d;rayon(gl_FragCoord.xy,o,d);vec2 px=(gl_FragCoord.xy-k.xy)/k.z;
  vec2 mb=vec2(MECHE.x,MECHE.y-OEIL)*D/(D+MECHE.z)+vec2(0.,OEIL);float vb=.90+.16*n(vec2(t*2.3,4.)),vf=.88+.22*n(vec2(t*1.1+px.x*.6,1.));
  vec3 c=pow(s.rgb,vec3(2.2))*2.*mix(vf,vb,exp(-dot(px-mb,px-mb)*7.));
  if(s.a>.003){vec3 f=o+d*((LIT-o.y)/min(d.y,-.001)),e=vec3(0.);if(f.z<FOND&&abs(f.x)<.40)e=braise(f.xz,t);
    // Flammes basses au fond, sur les bûches.
    vec3 q=o+d*((.50+D)/d.z);float y=(q.y-LIT-.02)/(.15+.36*n(vec2(q.x*7.+3.,t*.32)))/(1.1-1.6*abs(q.x+.02)),b=fbm(vec2(q.x*13.+.5*sin(t*.7+q.y*9.),q.y*8.-t*1.15));
    float fl=smoothstep(.12,.85,(1.-y)*1.05+(b-.50)*1.9)*smoothstep(-.10,.10,y)*smoothstep(.36,.24,abs(q.x));e+=feu(fl*.86)*vec3(1.,.95,.75);
    e+=vec3(.55,.13,.018)*exp(-max(px.y-.42,0.)*7.)*.16;
    for(int i=0;i<14;i++){float a=float(i),v=.10+.10*h(vec2(a,3.)),ph=fract(t*v+h(vec2(a,8.)));vec2 g=vec2(-.30+.60*h(vec2(a,1.))+.05*sin(t*.9+a*3.+ph*6.)*ph,.40+ph*.36);float l=length(px-g);e+=vec3(2.6,.9,.18)*smoothstep(.0028,.0006,l)*(1.-ph)*smoothstep(0.,.1,ph);}
    c+=e*s.a;}
  // La flamme de la bougie.
  vec2 g=(px-mb-vec2(.0025*sin(t*1.7)*(px.y-mb.y)*40.,0.))/vec2(.0088,.030)*(1.+.05*sin(t*5.3));g.y-=.62;float l=length(vec2(g.x*(1.+.75*smoothstep(-.3,1.2,g.y)),g.y));
  c+=vec3(2.4,1.25,.36)*smoothstep(1.,.35,l)*mix(.25,1.,smoothstep(-.85,-.2,g.y))+vec3(.9,.40,.09)*.0020/(dot(px-mb-vec2(0.,.018),px-mb-vec2(0.,.018))+.0022)*.32;
  c=1.-exp(-c*1.55);gl_FragColor=vec4(pow(c,vec3(.4545))+(h(gl_FragCoord.xy+fract(t))-.5)*.010,1.);
}`;
const PASSES = 6, DECALAGES = [[0, 0], [.33, -.17], [-.33, .17], [.17, .33], [-.17, -.33], [.4, .4]];

async function allumer() {
  const accueil = document.querySelector(".accueil"), toile = document.querySelector("#braises"), pause = document.querySelector(".pause");
  const calme = matchMedia("(prefers-reduced-motion: reduce)"), debout = matchMedia("(max-aspect-ratio: 1/1)");
  const gl = toile.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power", failIfMajorPerformanceCaveat: true });
  if (!gl) return;
  const nuanceur = (type, source) => { const s = gl.createShader(type); gl.shaderSource(s, source); gl.compileShader(s); return s; };
  const programme = (fragment) => {
    const p = gl.createProgram(); gl.attachShader(p, nuanceur(gl.VERTEX_SHADER, "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}")); gl.attachShader(p, nuanceur(gl.FRAGMENT_SHADER, fragment));
    gl.bindAttribLocation(p, 0, "p"); gl.linkProgram(p); return { p, u: (nom) => gl.getUniformLocation(p, nom) };
  };
  // La compilation prend une à quelques secondes : elle se fait en parallèle, l'image fixe reste visible entre-temps.
  const attente = gl.getExtension("KHR_parallel_shader_compile"), scene = programme(SCENE), vie = programme(VIE);
  while (attente && ![scene, vie].every(({ p }) => gl.getProgramParameter(p, attente.COMPLETION_STATUS_KHR))) await new Promise((r) => setTimeout(r, 60));
  if (![scene, vie].every(({ p }) => gl.getProgramParameter(p, gl.LINK_STATUS))) { console.info("Dessin d’accueil fixe :", gl.getShaderInfoLog(gl.getAttachedShaders(scene.p)[1]), gl.getShaderInfoLog(gl.getAttachedShaders(vie.p)[1])); return; }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const texture = gl.createTexture(), tampon = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, texture);
  for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
  let echelle = Math.min(devicePixelRatio || 1, 1.5), temps = 40, avant = 0, boucle = 0, visible = true, fige = calme.matches, lentes = 0, passe = 0, cadre = [0, 0, 1];
  const tailler = () => {
    const L = toile.clientWidth, H = toile.clientHeight; if (!L || !H) return; const f = Math.min(echelle, 1700 / L); toile.width = Math.round(L * f); toile.height = Math.round(H * f);
    // Même cadrage que l'image fixe de style.css : le foyer à 72 % de la largeur, ou centré quand l'écran est debout.
    cadre = debout.matches ? [toile.width / 2, parseFloat(getComputedStyle(accueil).getPropertyValue("--socle")) * f, toile.width] : [toile.width * 0.72, 0, toile.height];
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, toile.width, toile.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); passe = 0; regler();
  };
  const tracer = (prog) => { gl.useProgram(prog.p); gl.viewport(0, 0, toile.width, toile.height); gl.uniform2f(prog.u("r"), toile.width, toile.height); gl.uniform3f(prog.u("k"), ...cadre); gl.uniform1f(prog.u("t"), temps); };
  const dessiner = () => {
    if (passe < PASSES) { // Six rendus décalés d'une fraction de pixel, moyennés : des bords nets.
      gl.bindFramebuffer(gl.FRAMEBUFFER, tampon); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0); tracer(scene); gl.uniform2f(scene.u("dec"), ...DECALAGES[passe]);
      gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, 1 / (passe + 1)); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, null); passe++;
    }
    tracer(vie); gl.drawArrays(gl.TRIANGLES, 0, 3); toile.classList.add("prete");
  };
  const image = (m) => {
    boucle = fige && passe >= PASSES ? 0 : requestAnimationFrame(image); const ecart = m - avant; if (ecart < 30) return; avant = m;
    // Machine lente : la définition baisse avant que le défilement n'en souffre.
    if (passe >= PASSES && ecart > 60 && ecart < 400 && ++lentes === 10 && echelle > 0.5) { echelle *= 0.65; lentes = 0; tailler(); return; }
    if (!fige) temps += Math.min(ecart, 100) / 1000; dessiner();
  };
  const regler = () => { cancelAnimationFrame(boucle); boucle = 0; if (visible && !document.hidden && (!fige || passe < PASSES)) { avant = performance.now() - 40; boucle = requestAnimationFrame(image); } pause.textContent = fige ? "Animer le feu" : "Figer le feu"; };
  pause.hidden = false; pause.addEventListener("click", () => { fige = !fige; regler(); });
  calme.addEventListener("change", () => { fige = calme.matches; regler(); }); debout.addEventListener("change", tailler);
  document.addEventListener("visibilitychange", regler); new IntersectionObserver(([e]) => { visible = e.isIntersecting; regler(); }).observe(toile);
  toile.addEventListener("webglcontextlost", () => { cancelAnimationFrame(boucle); toile.classList.remove("prete"); pause.hidden = true; });
  new ResizeObserver(tailler).observe(toile);
}
allumer();
