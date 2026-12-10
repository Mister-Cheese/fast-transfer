package dev.fasttransfer;
import java.nio.file.*;
import java.nio.charset.StandardCharsets;
import net.minecraft.block.*;
import net.minecraft.util.math.BlockPos;
import net.minecraft.world.*;
public final class LogicTest {
 static int checks;
 static void check(boolean v) { checks++; if(!v) throw new AssertionError("check "+checks); }
 static final class Pos extends BlockPos { BlockPos above=this; public BlockPos func_177984_a(){return above;} }
 static final class W extends World {
  final Block block=new Block(); Block current=block; BlockPos powered; int scheduled, delay; Object target;
  public BlockState func_180495_p(BlockPos pos){return new BlockState(){public Block func_177230_c(){return current;}};}
  public boolean func_175640_z(BlockPos pos){return pos==powered;}
  public ITickList<Block> func_205220_G_(){return (p,b,d)->{scheduled++;delay=d;target=b;};}
 }
 public static void main(String[] args) throws Exception {
  Path path=Paths.get("config/test.properties");
  Settings s=Settings.load(path); check(s.hopper==1&&s.dispenser==1&&s.repeat&&Files.exists(path));
  Files.write(path,"hopperTicks=8\ndispenserTicks=4\nrepeatWhilePowered=false\n".getBytes(StandardCharsets.UTF_8));
  s=Settings.load(path);check(s.hopper==8&&s.dispenser==4&&!s.repeat);
  Files.write(path,"hopperTicks=-2\ndispenserTicks=abc\nrepeatWhilePowered=maybe\n".getBytes(StandardCharsets.UTF_8));
  s=Settings.load(path);check(s.hopper==1&&s.dispenser==1&&s.repeat);
  boolean vanilla=args.length>0;
  if(vanilla) Files.write(Paths.get("config/fasttransfer.properties"),"hopperTicks=8\ndispenserTicks=4\nrepeatWhilePowered=false\n".getBytes(StandardCharsets.UTF_8));
  check(FastTransfer.hopperCooldown(8)==(vanilla?8:1)); check(FastTransfer.hopperCooldown(7)==(vanilla?7:1));
  check(FastTransfer.hopperCooldown(0)==0);check(FastTransfer.hopperCooldown(30)==30);check(FastTransfer.dispenserDelay()==(vanilla?4:1));
  W w=new W(); Pos p=new Pos(); p.above=new Pos();
  FastTransfer.repeatIfPowered(w,p,w.block);check(w.scheduled==0);
  w.powered=p; FastTransfer.repeatIfPowered(w,p,w.block);check(w.scheduled==(vanilla?0:1));
  if(!vanilla) check(w.delay==1&&w.target==w.block);
  w.powered=p.above; FastTransfer.repeatIfPowered(w,p,w.block);check(w.scheduled==(vanilla?0:2));
  w.current=new Block(); FastTransfer.repeatIfPowered(w,p,w.block);check(w.scheduled==(vanilla?0:2));
  System.out.println("PASS "+checks+" checks ("+(vanilla?"vanilla settings":"fast settings")+")");
 }
}
