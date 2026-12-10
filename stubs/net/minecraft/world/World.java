package net.minecraft.world;
import net.minecraft.block.*;
import net.minecraft.util.math.BlockPos;
public abstract class World {
 public abstract BlockState func_180495_p(BlockPos pos);
 public abstract boolean func_175640_z(BlockPos pos);
 public abstract ITickList<Block> func_205220_G_();
}
