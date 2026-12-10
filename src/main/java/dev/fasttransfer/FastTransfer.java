package dev.fasttransfer;

import java.nio.file.*;
import java.util.logging.Logger;
import net.minecraftforge.fml.common.Mod;
import net.minecraft.block.Block;
import net.minecraft.util.math.BlockPos;
import net.minecraft.world.World;

@Mod("fasttransfer")
public final class FastTransfer {
    private static final Logger LOG = Logger.getLogger("FastTransfer");
    private static final Settings SETTINGS = Settings.load(Paths.get("config", "fasttransfer.properties"));
    public FastTransfer() {
        LOG.info("Fast Transfer: hopper=" + SETTINGS.hopper + ", dispenser=" + SETTINGS.dispenser + ", repeat=" + SETTINGS.repeat);
    }
    public static int hopperCooldown(int original) {
        if (original == 8) return SETTINGS.hopper;
        if (original == 7) return Math.max(1, SETTINGS.hopper - 1);
        return original;
    }
    public static int dispenserDelay() { return SETTINGS.dispenser; }
    // Called after the existing vanilla dispense operation, on the logical server.
    public static void repeatIfPowered(World world, BlockPos pos, Block block) {
        if (!SETTINGS.repeat) return;
        if (world.func_180495_p(pos).func_177230_c() != block) return;
        if (world.func_175640_z(pos) || world.func_175640_z(pos.func_177984_a())) {
            world.func_205220_G_().func_205360_a(pos, block, SETTINGS.dispenser);
        }
    }
}
