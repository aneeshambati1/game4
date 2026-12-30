import ctypes as C, ctypes.util, os, re, pathlib
root = pathlib.Path(__file__).resolve().parents[1]
def lib(env, candidates):
    for path in ([os.environ.get(env)] + candidates):
        if path:
            try: return C.CDLL(path)
            except OSError: pass
    raise RuntimeError("Missing EGL/GLES library: set " + env)
E=lib("GAME4_EGL_LIBRARY", ["/usr/lib/chromium/libEGL.so", ctypes.util.find_library("EGL")])
G=lib("GAME4_GLES_LIBRARY", ["/usr/lib/chromium/libGLESv2.so", ctypes.util.find_library("GLESv2")])
D=C.c_void_p; I=C.c_int
E.eglGetProcAddress.restype=C.c_void_p; E.eglGetProcAddress.argtypes=[C.c_char_p]
addr=E.eglGetProcAddress(b"eglGetPlatformDisplayEXT")
if not addr: raise RuntimeError("eglGetPlatformDisplayEXT unavailable")
get_display=C.CFUNCTYPE(D,C.c_uint,D,C.POINTER(I))(addr)
display=get_display(0x31DD,D(0),None)
E.eglInitialize.argtypes=[D,C.POINTER(I),C.POINTER(I)]; E.eglInitialize.restype=C.c_uint
major,minor=I(),I()
if not E.eglInitialize(display,C.byref(major),C.byref(minor)): raise RuntimeError("eglInitialize failed")
E.eglBindAPI.argtypes=[C.c_uint]; E.eglBindAPI.restype=C.c_uint
if not E.eglBindAPI(0x30A0): raise RuntimeError("eglBindAPI failed")
attrs=(I*5)(0x3033,1,0x3040,0x0040,0x3038); cfg=D(); count=I()
E.eglChooseConfig.argtypes=[D,C.POINTER(I),C.POINTER(D),I,C.POINTER(I)]; E.eglChooseConfig.restype=C.c_uint
if not E.eglChooseConfig(display,attrs,C.byref(cfg),1,C.byref(count)) or count.value<1: raise RuntimeError("eglChooseConfig failed")
pa=(I*5)(0x3057,16,0x3056,16,0x3038)
E.eglCreatePbufferSurface.argtypes=[D,D,C.POINTER(I)]; E.eglCreatePbufferSurface.restype=D
surface=E.eglCreatePbufferSurface(display,cfg,pa)
ca=(I*3)(0x3098,3,0x3038)
E.eglCreateContext.argtypes=[D,D,D,C.POINTER(I)]; E.eglCreateContext.restype=D
context=E.eglCreateContext(display,cfg,D(0),ca)
E.eglMakeCurrent.argtypes=[D,D,D,D]; E.eglMakeCurrent.restype=C.c_uint
if not context or not E.eglMakeCurrent(display,surface,surface,context): raise RuntimeError("OpenGL ES 3 context creation failed")
G.glGetString.argtypes=[C.c_uint]; G.glGetString.restype=C.c_char_p
print("EGL",major.value,minor.value,"GLES",G.glGetString(0x1F02),G.glGetString(0x1F01))
for n,restype,args in [
 ("glCreateShader",C.c_uint,[C.c_uint]),("glShaderSource",None,[C.c_uint,C.c_int,C.POINTER(C.c_char_p),C.POINTER(I)]),
 ("glCompileShader",None,[C.c_uint]),("glGetShaderiv",None,[C.c_uint,C.c_uint,C.POINTER(I)]),
 ("glGetShaderInfoLog",None,[C.c_uint,C.c_int,C.POINTER(I),C.c_char_p]),("glCreateProgram",C.c_uint,[]),
 ("glAttachShader",None,[C.c_uint,C.c_uint]),("glLinkProgram",None,[C.c_uint]),
 ("glGetProgramiv",None,[C.c_uint,C.c_uint,C.POINTER(I)]),("glGetProgramInfoLog",None,[C.c_uint,C.c_int,C.POINTER(I),C.c_char_p])]:
 f=getattr(G,n); f.argtypes=args; f.restype=restype
src=(root/"shaders.js").read_text()
def extract(name):
 m=re.search(r"const "+re.escape(name)+r"\s*=\s*\x60(.*?)\x60;",src,re.S)
 if not m: raise RuntimeError("Missing shader "+name)
 return m.group(1).encode()
def compile_shader(name,kind):
 sid=G.glCreateShader(kind); ptr=C.c_char_p(extract(name)); G.glShaderSource(sid,1,C.byref(ptr),None); G.glCompileShader(sid)
 ok=I(); G.glGetShaderiv(sid,0x8B81,C.byref(ok))
 if not ok.value:
  log=C.create_string_buffer(32768); size=I(); G.glGetShaderInfoLog(sid,len(log),C.byref(size),log); raise RuntimeError(name+" compile: "+log.value.decode(errors="replace"))
 return sid
pairs=[("meshVS","meshFS"),("depthVS","depthFS"),("fsVS","skyFS"),("fsVS","downFS"),("fsVS","upFS"),("fsVS","finalFS"),("fsVS","fxaaFS"),("starVS","starFS")]
for vsn,fsn in pairs:
 vs=compile_shader(vsn,0x8B31); fs=compile_shader(fsn,0x8B30); p=G.glCreateProgram(); G.glAttachShader(p,vs); G.glAttachShader(p,fs); G.glLinkProgram(p); ok=I(); G.glGetProgramiv(p,0x8B82,C.byref(ok))
 if not ok.value:
  log=C.create_string_buffer(32768); size=I(); G.glGetProgramInfoLog(p,len(log),C.byref(size),log); raise RuntimeError(vsn+"/"+fsn+" link: "+log.value.decode(errors="replace"))
 print("PASS",vsn,"+",fsn)
for n,restype,args in [
 ("glGenTextures",None,[I,C.POINTER(C.c_uint)]),("glBindTexture",None,[C.c_uint,C.c_uint]),
 ("glTexImage2D",None,[C.c_uint,I,I,I,I,I,C.c_uint,C.c_uint,D]),("glTexParameteri",None,[C.c_uint,C.c_uint,I]),
 ("glGenFramebuffers",None,[I,C.POINTER(C.c_uint)]),("glBindFramebuffer",None,[C.c_uint,C.c_uint]),
 ("glFramebufferTexture2D",None,[C.c_uint,C.c_uint,C.c_uint,C.c_uint,I]),("glDrawBuffers",None,[I,C.POINTER(C.c_uint)]),
 ("glReadBuffer",None,[C.c_uint]),("glCheckFramebufferStatus",C.c_uint,[C.c_uint]),
 ("glGenRenderbuffers",None,[I,C.POINTER(C.c_uint)]),("glBindRenderbuffer",None,[C.c_uint,C.c_uint]),
 ("glRenderbufferStorage",None,[C.c_uint,C.c_uint,I,I]),("glFramebufferRenderbuffer",None,[C.c_uint,C.c_uint,C.c_uint,C.c_uint])]:
 f=getattr(G,n); f.argtypes=args; f.restype=restype
def tex(internal,fmt,typ):
 t=C.c_uint(); G.glGenTextures(1,C.byref(t)); G.glBindTexture(0x0DE1,t.value); G.glTexImage2D(0x0DE1,0,internal,64,64,0,fmt,typ,None); return t
def fbo(label,t,attachment=0x8CE0,depth=None,depth_only=False):
 fb=C.c_uint(); G.glGenFramebuffers(1,C.byref(fb)); G.glBindFramebuffer(0x8D40,fb.value); G.glFramebufferTexture2D(0x8D40,attachment,0x0DE1,t.value,0)
 if depth: G.glFramebufferRenderbuffer(0x8D40,0x8D00,0x8D41,depth.value)
 if depth_only:
  none=(C.c_uint*1)(0); G.glDrawBuffers(1,none); G.glReadBuffer(0)
 status=G.glCheckFramebufferStatus(0x8D40); print(label,hex(status))
 if status!=0x8CD5: raise RuntimeError(label+" incomplete")
shadow=tex(0x81A6,0x1902,0x1405); G.glTexParameteri(0x0DE1,0x884C,0x884E); G.glTexParameteri(0x0DE1,0x884D,0x0203); fbo("DEPTH_SHADOW_FBO",shadow,0x8D00,depth_only=True)
fbo("RGBA8_POST_FBO",tex(0x8058,0x1908,0x1401))
hdr=tex(0x881A,0x1908,0x140B); rb=C.c_uint(); G.glGenRenderbuffers(1,C.byref(rb)); G.glBindRenderbuffer(0x8D41,rb.value); G.glRenderbufferStorage(0x8D41,0x81A6,64,64); fbo("RGBA16F_SCENE_FBO",hdr,depth=rb)
print("PASS: eight GLES shader programs and all three renderer framebuffers")
