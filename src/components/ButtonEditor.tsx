"use client";
import {useState} from "react";
import {ArrowDown,ArrowUp,Eye,EyeOff,Github,Globe,GripVertical,Link2,Linkedin,Mail,Plus,Trash2,Twitter,Youtube} from "lucide-react";
import {badgeImage,createButton,destination,services,type ProfileButton,type Service} from "@/lib/profile-buttons";

const icons={github:Github,portfolio:Globe,linkedin:Linkedin,email:Mail,x:Twitter,youtube:Youtube,custom:Link2};
type Props={buttons:ProfileButton[]; login:string; update:(buttons:ProfileButton[])=>void};
export function ButtonEditor({buttons,login,update}:Props) {
  const [selected,select]=useState(0);
  const [hover,over]=useState(-1);
  const index=Math.min(selected,buttons.length-1);
  const current=buttons[index];
  function change(patch:Partial<ProfileButton>,at=index){
    update(buttons.map((b,i)=>i===at?{...b,...patch}:b));
  }
  function move(from:number,to:number){
    if(!Number.isInteger(from)||from<0||from>=buttons.length||to<0||to>=buttons.length)return;
    const copy=[...buttons];
    copy.splice(to,0,...copy.splice(from,1));
    update(copy);select(to);
  }
  return <div className="buttonDesigner">
    <div className="buttonStack" aria-label="Profile buttons">
      {buttons.map((button,i)=>{
        const Icon=icons[button.kind];
        const name=button.title||services[button.kind][0];
        return <div key={i} data-selected={i===index} data-drop={i===hover} draggable
          onDragStart={e=>e.dataTransfer.setData("application/gitfaces-button",String(i))}
          onDragEnd={()=>over(-1)}
          onDragOver={e=>{if(e.dataTransfer.types.includes("application/gitfaces-button")){e.preventDefault();over(i)}}}
          onDrop={e=>{e.preventDefault();over(-1);const v=e.dataTransfer.getData("application/gitfaces-button");if(v)move(Number(v),i)}}>
          <button aria-label={"Edit "+name+" button"} aria-pressed={i===index} onClick={()=>select(i)}>
            <GripVertical size={14}/><Icon size={17}/><span>{name}</span><i style={{background:button.color}}/>
          </button>
          <button aria-label={(button.visible?"Hide ":"Show ")+name} onClick={()=>change({visible:!button.visible},i)}>
            {button.visible?<Eye size={16}/>:<EyeOff size={16}/>}
          </button>
        </div>
      })}
    </div>
    {current && <div className="buttonSettings">
      <div><strong>Edit button</strong>
        <button aria-label="Move button up" disabled={!index} onClick={()=>move(index,index-1)}><ArrowUp size={16}/></button>
        <button aria-label="Move button down" disabled={index===buttons.length-1} onClick={()=>move(index,index+1)}><ArrowDown size={16}/></button>
        <button aria-label="Remove button" onClick={()=>update(buttons.filter((_,i)=>i!==index))}><Trash2 size={16}/></button>
      </div>
      <div className="badgeSample">
        <img alt="Button preview" src={badgeImage(current)} referrerPolicy="no-referrer"/>
      </div>
      <label>{services[current.kind][3]}
        <input value={current.target} maxLength={500} onChange={e=>change({target:e.target.value})} placeholder={current.kind==="portfolio"||current.kind==="custom"?"https://example.com":"Enter a destination"}/>
      </label>
      {!destination(current)&&<small role="status">Enter a valid destination to include this button.</small>}
      <div className="buttonPair">
        <label>Title<input value={current.title} maxLength={30} onChange={e=>change({title:e.target.value})}/></label>
        <label>Label<input value={current.label} maxLength={40} onChange={e=>change({label:e.target.value})}/></label>
      </div>
      <div className="buttonPair">
        <label>Shape<select value={current.style} onChange={e=>change({style:e.target.value as ProfileButton["style"]})}>
          <option value="for-the-badge">Bold</option><option value="flat">Compact</option><option value="flat-square">Square</option><option value="plastic">Glossy</option>
        </select></label>
        <label>Accent<input type="color" value={current.color} onChange={e=>change({color:e.target.value})}/></label>
      </div>
      {services[current.kind][2]&&<label className="logoSwitch"><input type="checkbox" checked={current.logo} onChange={e=>change({logo:e.target.checked})}/> Show icon</label>}
    </div>}
    <strong>Add a button</strong>
    <div className="serviceChoices">{(Object.keys(services) as Service[]).map(kind=>{
      const Icon=icons[kind];
      return <button key={kind} disabled={buttons.length>=10} onClick={()=>{
        update([...buttons,createButton(kind,kind==="github"?login:"")]);select(buttons.length)
      }}><Icon size={15}/>{services[kind][0]}<Plus size={13}/></button>
    })}</div>
    {buttons.length>=10&&<small>Up to ten buttons. Remove one to add another.</small>}
  </div>
}
