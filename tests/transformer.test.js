// Synthetic ASM API contract fixtures. Not a Forge/Nashorn/ASM integration test.
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const O = { ALOAD:25, ILOAD:21, ISTORE:54, PUTFIELD:181, RETURN:177,
  INVOKESTATIC:184, INVOKEVIRTUAL:182, INVOKEINTERFACE:185, ICONST_4:7 };
class Node { constructor(op, props={}) {this.op=op; Object.assign(this, props);} getOpcode(){return this.op;} getPrevious(){return this.prev??null;} }
class Var extends Node {constructor(op,v){super(op,{var:v});}}
class Call extends Node {constructor(op,owner,name,desc,itf){super(op,{owner,name,desc,itf});}}
class List {constructor(nodes=[]){this.nodes=nodes;this.link();} link(){this.nodes.forEach((n,i)=>n.prev=this.nodes[i-1]??null);} size(){return this.nodes.length;} get(i){return this.nodes[i];} add(n){this.nodes.push(n);this.link();} insert(l){this.nodes.unshift(...l.nodes);this.link();} insertBefore(n,l){this.nodes.splice(this.nodes.indexOf(n),0,...l.nodes);this.link();} set(n,replacement){this.nodes[this.nodes.indexOf(n)]=replacement;this.link();}}
const logs=[];
const api={mapMethod:n=>n,log:(level,message)=>logs.push({level,message})};
const types={'net.minecraftforge.coremod.api.ASMAPI':api,'org.objectweb.asm.Opcodes':O,'org.objectweb.asm.tree.InsnList':List,'org.objectweb.asm.tree.VarInsnNode':Var,'org.objectweb.asm.tree.MethodInsnNode':Call};
const ctx=vm.createContext({Java:{type:n=>{assert.ok(types[n],n);return types[n];}}});
vm.runInContext(fs.readFileSync(path.join(__dirname,'../src/main/resources/coremods/fasttransfer.js'),'utf8'),ctx);
const t=vm.runInContext('initializeCoreMod()',ctx);
const method=(name,desc,nodes)=>({name,desc,instructions:new List(nodes),maxStack:3});
const cls=(name,methods)=>({name,methods:{size:()=>methods.length,get:i=>methods[i]},fixtureMethods:methods});
const hopperName='net/minecraft/tileentity/HopperTileEntity';
const dispenserName='net/minecraft/block/DispenserBlock';
const pos='Lnet/minecraft/util/math/BlockPos;', state='Lnet/minecraft/block/BlockState;', world='Lnet/minecraft/world/World;', block='Lnet/minecraft/block/Block;';
const hopper=()=>cls(hopperName,[method('func_145896_c','(I)V',[new Var(O.ALOAD,0),new Var(O.ILOAD,1),new Node(O.PUTFIELD,{owner:hopperName,desc:'I'}),new Node(O.RETURN)])]);
const dispenser=()=>cls(dispenserName,[method('func_220069_a','('+state+world+pos+block+pos+'Z)V',[new Node(O.ICONST_4),new Node(-1),new Call(O.INVOKEINTERFACE,'net/minecraft/world/ITickList','func_205360_a','('+pos+'Ljava/lang/Object;I)V',true),new Node(O.RETURN)]),method('func_225534_a_','('+state+'Lnet/minecraft/world/server/ServerWorld;'+pos+'Ljava/util/Random;)V',[new Var(O.ALOAD,0),new Var(O.ALOAD,2),new Var(O.ALOAD,3),new Call(O.INVOKEVIRTUAL,dispenserName,'func_176439_d','(Lnet/minecraft/world/server/ServerWorld;'+pos+')V',false),new Node(O.RETURN)])]);
const snapshot=c=>c.fixtureMethods.map(m=>m.instructions.nodes.map(n=>[n.op,n.var,n.name,n.desc,n.owner]));
const h=hopper(); assert.equal(t.fasttransfer_hopper.transformer(h),h); assert.deepEqual(h.fixtureMethods[0].instructions.nodes.slice(0,3).map(n=>n.op),[O.ILOAD,O.INVOKESTATIC,O.ISTORE]); assert.equal(h.fixtureMethods[0].instructions.get(1).name,'hopperCooldown');
const d=dispenser(); assert.equal(t.fasttransfer_dispenser.transformer(d),d); assert.equal(d.fixtureMethods[0].instructions.get(0).name,'dispenserDelay'); assert.deepEqual(d.fixtureMethods[1].instructions.nodes.slice(-5).map(n=>n.op),[O.ALOAD,O.ALOAD,O.ALOAD,O.INVOKESTATIC,O.RETURN]); assert.equal(d.fixtureMethods[1].instructions.nodes.at(-2).name,'repeatIfPowered');
const wrongH=hopper(); wrongH.fixtureMethods[0].instructions.get(2).desc='J'; const hs=snapshot(wrongH); assert.throws(()=>t.fasttransfer_hopper.transformer(wrongH),/unexpected hopper/); assert.deepEqual(snapshot(wrongH),hs);
const wrongD=dispenser(); wrongD.fixtureMethods[1].instructions.get(3).name='wrong'; const ds=snapshot(wrongD); assert.throws(()=>t.fasttransfer_dispenser.transformer(wrongD),/unexpected dispenser tick/); assert.deepEqual(snapshot(wrongD),ds);
const duplicate=dispenser(); const l=duplicate.fixtureMethods[0].instructions; l.add(new Node(O.ICONST_4)); l.add(new Call(O.INVOKEINTERFACE,'net/minecraft/world/ITickList','func_205360_a','('+pos+'Ljava/lang/Object;I)V',true)); const du=snapshot(duplicate); assert.throws(()=>t.fasttransfer_dispenser.transformer(duplicate),/unexpected dispenser schedule/); assert.deepEqual(snapshot(duplicate),du);
assert.throws(()=>t.fasttransfer_hopper.transformer(h),/unexpected hopper/); assert.throws(()=>t.fasttransfer_dispenser.transformer(d),/unexpected dispenser schedule/); assert.equal(logs.filter(x=>x.level==='INFO').length,2); assert.equal(logs.filter(x=>x.level==='ERROR').length,5);
console.log('PASS: 17 transformer fixture assertions (synthetic Java/ASM API)');
