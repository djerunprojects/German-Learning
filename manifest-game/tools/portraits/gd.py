# queue worker: q/*.json -> {out, kind:t|i|p, prompt, neg, seed, steps, cfg, w, h, img, mask, strength, fast}
import json,glob,os,time,torch,traceback
from PIL import Image
from diffusers import StableDiffusionXLPipeline as T2I,StableDiffusionXLImg2ImgPipeline as I2I,StableDiffusionXLInpaintPipeline as INP,EulerAncestralDiscreteScheduler as EA,EulerDiscreteScheduler as EU
from looks import NEG
torch.set_num_threads(4); D=os.path.dirname(os.path.abspath(__file__)); os.chdir(D); log=lambda *a:print(time.strftime('%H:%M:%S'),*a,flush=True)
t=time.time(); p=T2I.from_single_file('m/opt.safetensors',config=D+'/m',torch_dtype=torch.bfloat16,local_files_only=True); p.unet.to(memory_format=torch.channels_last); p.vae.enable_tiling(); p.set_progress_bar_config(disable=True)
base=p.scheduler.config; p.load_lora_weights('aux/lightning8.safetensors',adapter_name='l',local_files_only=True); i2=I2I(**p.components); ip=INP(**p.components); log('ready',round(time.time()-t))
@torch.no_grad()
def enc(pos,neg):
    # prompts longer than 75 tokens: encode in chunks and join, so nothing is cut off
    def ids(tk,s):
        parts=[x.strip() for x in s.split(',') if x.strip()]; ch=[[]]
        for x in parts:
            i=tk(x+',',add_special_tokens=False).input_ids
            if len(ch[-1])+len(i)>75: ch.append([])
            ch[-1]+=i
        return ch
    out=[]
    A=[[ids(tk,s) for tk in (p.tokenizer,p.tokenizer_2)] for s in (pos,neg)]; n=max(len(c) for a in A for c in a)
    for a in A:
        em=[];pool=None
        for tk,te,ch in ((p.tokenizer,p.text_encoder,a[0]),(p.tokenizer_2,p.text_encoder_2,a[1])):
            hs=[]
            for c in ch+[[]]*(n-len(ch)):
                pad=tk.pad_token_id if tk.pad_token_id is not None else tk.eos_token_id
                r=te(torch.tensor([[tk.bos_token_id]+c+[tk.eos_token_id]+[pad]*(75-len(c))]),output_hidden_states=True); hs.append(r.hidden_states[-2])
                if te is p.text_encoder_2 and pool is None: pool=r[0]
            em.append(torch.cat(hs,1))
        out.append((torch.cat(em,2),pool))
    return out
while True:
    js=sorted(glob.glob('q/*.json'),key=lambda f:(json.load(open(f)).get('pri',5),f))
    if not js: time.sleep(.5); continue
    f=js[0]; t=time.time()
    try: j=json.load(open(f))
    except FileNotFoundError: continue
    try:
        fast=j.get('fast',0); P={'t':p,'i':i2,'p':ip}[j.get('kind','t')]
        (P.unet.enable_adapters() if hasattr(P.unet,'enable_adapters') else None) if fast else P.unet.disable_adapters()
        P.scheduler=EU.from_config(base,timestep_spacing='trailing',prediction_type='epsilon') if fast else EA.from_config(base)
        (e,pe),(ne,npe)=enc(j['prompt'],j.get('neg',NEG)); a=dict(prompt_embeds=e,pooled_prompt_embeds=pe,negative_prompt_embeds=ne,negative_pooled_prompt_embeds=npe,num_inference_steps=j.get('steps',8 if fast else 26),guidance_scale=j.get('cfg',1.0 if fast else 5.5),generator=torch.Generator().manual_seed(j.get('seed',1)))
        k=j.get('kind','t'); w,h=j.get('w',832),j.get('h',1216)
        if k!='t': a.update(image=Image.open(j['img']).convert('RGB').resize((w,h),1),strength=j.get('strength',.4))
        if k=='p': a.update(mask_image=Image.open(j['mask']).convert('L').resize((w,h),1))
        if k!='i': a.update(width=w,height=h)
        def cb(pp,i,ts,kw):
            if i==1: log(j['out'],'step 2 at',round(time.time()-t))
            return kw
        im=P(**a,callback_on_step_end=cb).images[0]; im.save(j['out']+'.tmp','PNG'); os.replace(j['out']+'.tmp',j['out']); log(j['out'],round(time.time()-t),'s')
    except Exception: log('ERR',f); traceback.print_exc()
    if os.path.exists(f): os.remove(f)
