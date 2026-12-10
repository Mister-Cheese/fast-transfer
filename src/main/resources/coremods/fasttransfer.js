// Forge 1.16.5 / SRG. No inventory transaction or registry replacement.
function initializeCoreMod() {
    var A = Java.type('net.minecraftforge.coremod.api.ASMAPI');
    var O = Java.type('org.objectweb.asm.Opcodes');
    var List = Java.type('org.objectweb.asm.tree.InsnList');
    var Var = Java.type('org.objectweb.asm.tree.VarInsnNode');
    var Call = Java.type('org.objectweb.asm.tree.MethodInsnNode');
    var helper = 'dev/fasttransfer/FastTransfer';
    var pos = 'Lnet/minecraft/util/math/BlockPos;';
    var world = 'Lnet/minecraft/world/World;';
    var state = 'Lnet/minecraft/block/BlockState;';
    var block = 'Lnet/minecraft/block/Block;';
    function method(cls, srg, desc) {
        var name = String(A.mapMethod(srg)), found = null;
        for (var i=0; i<cls.methods.size(); i++) {
            var m=cls.methods.get(i);
            if ((String(m.name) === name || String(m.name) === srg) && String(m.desc) === desc) {
                if (found !== null) throw new Error('duplicate method '+srg);
                found=m;
            }
        }
        if (found === null) throw new Error('missing method '+srg+desc);
        return found;
    }
    function call(name, desc) { return new Call(O.INVOKESTATIC,helper,name,desc,false); }
    function previousCode(n) { n=n.getPrevious(); while(n !== null && n.getOpcode()<0) n=n.getPrevious(); return n; }
    function code(m) {
        var result=[];
        for (var i=0;i<m.instructions.size();i++) { var n=m.instructions.get(i); if(n.getOpcode()>=0) result.push(n); }
        return result;
    }
    function guarded(label, transform) {
        return function(cls) {
            // Preflight all assumptions before mutation. A conflict must not guess at a site.
            try { transform(cls); A.log('INFO','FastTransfer: '+label+' patch applied'); }
            catch (e) { A.log('ERROR','FastTransfer: '+label+' patch failed; incompatible bytecode: '+e); throw e; }
            return cls;
        };
    }
    return {
        'fasttransfer_hopper': {
            'target': {'type':'CLASS','name':'net.minecraft.tileentity.HopperTileEntity'},
            'transformer': guarded('hopper',function(cls) {
                var m=method(cls,'func_145896_c','(I)V'), c=code(m);
                if (c.length!==4 || c[0].getOpcode()!==O.ALOAD || c[0]['var']!==0 || c[1].getOpcode()!==O.ILOAD || c[1]['var']!==1 ||
                    c[2].getOpcode()!==O.PUTFIELD || String(c[2].owner)!==String(cls.name) || String(c[2].desc)!=='I' || c[3].getOpcode()!==O.RETURN)
                    throw new Error('unexpected hopper cooldown setter');
                var ins=new List();
                ins.add(new Var(O.ILOAD,1));
                ins.add(call('hopperCooldown','(I)I'));
                ins.add(new Var(O.ISTORE,1));
                m.instructions.insert(ins);
                m.maxStack=Math.max(m.maxStack,1);
            })
        },
        'fasttransfer_dispenser': {
            'target': {'type':'CLASS','name':'net.minecraft.block.DispenserBlock'},
            'transformer': guarded('dispenser/dropper',function(cls) {
                var neighbor=method(cls,'func_220069_a','('+state+world+pos+block+pos+'Z)V');
                var tick=method(cls,'func_225534_a_','('+state+'Lnet/minecraft/world/server/ServerWorld;'+pos+'Ljava/util/Random;)V');
                var schedule=String(A.mapMethod('func_205360_a')), site=null;
                for (var i=0;i<neighbor.instructions.size();i++) {
                    var n=neighbor.instructions.get(i);
                    if (n.getOpcode()===O.INVOKEINTERFACE && String(n.owner)==='net/minecraft/world/ITickList' &&
                        (String(n.name)===schedule || String(n.name)==='func_205360_a') && String(n.desc)==='('+pos+'Ljava/lang/Object;I)V') {
                        var prev=previousCode(n);
                        if(prev===null || prev.getOpcode()!==O.ICONST_4 || site!==null)
                            throw new Error('unexpected dispenser schedule site');
                        site=prev;
                    }
                }
                var c=code(tick), dispense=String(A.mapMethod('func_176439_d'));
                if(site===null || c.length!==5 || c[0].getOpcode()!==O.ALOAD || c[0]['var']!==0 || c[1].getOpcode()!==O.ALOAD || c[1]['var']!==2 || c[2].getOpcode()!==O.ALOAD || c[2]['var']!==3 ||
                    c[3].getOpcode()!==O.INVOKEVIRTUAL || String(c[3].owner)!==String(cls.name) || (String(c[3].name)!==dispense && String(c[3].name)!=='func_176439_d') ||
                    String(c[3].desc)!=='(Lnet/minecraft/world/server/ServerWorld;'+pos+')V' || c[4].getOpcode()!==O.RETURN)
                    throw new Error('unexpected dispenser tick body');
                var add=new List();
                add.add(new Var(O.ALOAD,2));
                add.add(new Var(O.ALOAD,3));
                add.add(new Var(O.ALOAD,0));
                add.add(call('repeatIfPowered','('+world+pos+block+')V'));
                neighbor.instructions.set(site,call('dispenserDelay','()I'));
                tick.instructions.insertBefore(c[4],add);
                tick.maxStack=Math.max(tick.maxStack,3);
            })
        }
    };
}
