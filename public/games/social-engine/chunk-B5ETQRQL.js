var o=[],n=0,l=e=>{o.push(e),e.then(()=>n++,()=>{})},r=()=>n===o.length;function d(e,i,t){if(r())return e();i(),Promise.all(o).then(e,t)}export{l as a,r as b,d as c};
