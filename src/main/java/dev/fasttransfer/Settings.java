package dev.fasttransfer;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.Properties;
import java.util.logging.Logger;

final class Settings {
    private static final Logger LOG = Logger.getLogger("FastTransfer");
    private static final String DEFAULT_CONFIG = "# Fast Transfer 1.0.0 - restart Minecraft after editing.\n"
        + "# Hopper 1-8; dispenser 1-4 (game ticks).\n"
        + "# Set 8, 4, false to restore vanilla behavior.\n"
        + "hopperTicks=1\ndispenserTicks=1\nrepeatWhilePowered=true\n";
    final int hopper, dispenser;
    final boolean repeat;
    Settings(int hopper, int dispenser, boolean repeat) {
        this.hopper = hopper; this.dispenser = dispenser; this.repeat = repeat;
    }
    static Settings load(Path path) {
        Properties p = new Properties();
        try {
            Path parent = path.toAbsolutePath().getParent();
            Files.createDirectories(parent);
            if (Files.notExists(path)) {
                // Never replace a user file, including one created concurrently.
                try { Files.write(path, DEFAULT_CONFIG.getBytes(StandardCharsets.US_ASCII), StandardOpenOption.CREATE_NEW, StandardOpenOption.WRITE); }
                catch (FileAlreadyExistsException ignored) { }
            }
            try (InputStream in = Files.newInputStream(path)) { p.load(in); }
        } catch (IOException | IllegalArgumentException | SecurityException ex) {
            LOG.warning("Cannot read Fast Transfer configuration; using built-in defaults (1, 1, true): " + ex);
            return new Settings(1, 1, true);
        }
        return new Settings(integer(p,"hopperTicks",1,8), integer(p,"dispenserTicks",1,4), bool(p,"repeatWhilePowered",true));
    }
    private static int integer(Properties p, String key, int low, int high) {
        String raw = p.getProperty(key, Integer.toString(low));
        try { int n = Integer.parseInt(raw.trim()); if (n >= low && n <= high) return n; }
        catch (NumberFormatException ignored) { }
        LOG.warning("Invalid " + key + ": using " + low);
        return low;
    }
    private static boolean bool(Properties p, String key, boolean fallback) {
        String raw = p.getProperty(key, Boolean.toString(fallback)).trim();
        if (raw.equalsIgnoreCase("true")) return true;
        if (raw.equalsIgnoreCase("false")) return false;
        LOG.warning("Invalid " + key + ": using " + fallback);
        return fallback;
    }
}
