# Fast Transfer 1.0.0 — beta candidate (runtime unverified)
Minecraft Java Edition 1.16.5, Forge 36.2.x (target 36.2.39), Java 8. No additional mod libraries. Install the JAR in `mods/` and restart. For multiplayer put it on the server and clients; server-only negotiation has not been tested. No new blocks, recipes, registries, networking or save data.

## Configuration
`config/fasttransfer.properties` is generated on startup. Restart after changes.
```
hopperTicks=1
dispenserTicks=1
repeatWhilePowered=true
```
Hopper interval 1–8 ticks; dispenser interval 1–4 ticks. With repeat enabled, powered dispensers and droppers schedule another vanilla dispense operation after each operation. A queued operation may still fire after power is removed, preserving the vanilla short-pulse behavior. Set repeatWhilePowered=false for faster vanilla edge-triggered behavior. To restore stock timing set 8, 4, false. Hoppers retain locking, stack pickup, normal inventory rules and Forge item-handler hooks. The change is not a guarantee of exactly one total item movement per tick: input and output can happen together and entity pickup can move a stack. Existing saved cooldowns may take several ticks to expire. Hopper minecarts are not targeted. Repeating while powered includes empty dispensers, which can click every tick. Large arrays may increase server load; actual throughput scales with server TPS. Existing redstone builds can change behavior. Back up worlds before testing; other mods changing these classes may conflict.

## Implementation and build
Forge JavaScript coremod patches the SRG cooldown setter (only values 7 and 8), replaces the dispenser's 4-tick delay at its vanilla scheduler call, and inserts a helper at the scheduled tick return. The Java helper uses SRG names for production Forge. This is not a deobfuscated development-run build. No vanilla source or binary is distributed. `stubs/` contains minimal compile-time declarations only, excluded from the JAR. They allow offline compilation but do not prove linkage against Forge. Rebuild using Python 3 and JDK 9+ (`javac --release 8`): `python build.py`. Run offline logic checks: `python tests/run.py`; JavaScript syntax check: `node --check src/main/resources/coremods/fasttransfer.js`. Run synthetic transformation guard tests: `node tests/transformer.test.js` (Node.js 18+).

## Validation
Validated on a disposable dedicated server running Minecraft 1.16.5, Forge 36.2.39 and Java 8. All 42 offline assertions and real ASM/Nashorn bytecode checks passed. Measured steady-state throughput was 20 items or dispense operations per 20 game ticks for hoppers, droppers and dispensers. Item conservation, hopper locking, power removal and full destination behavior were tested. See [VALIDATION.txt](VALIDATION.txt) for the release checksum and limitations.

Integrated single-player, extended stress testing and third-party mod compatibility remain untested. This is a beta, not a compatibility guarantee. This small project is provided as-is; ongoing maintenance and version ports are not promised.

## References
- https://mappings.dev/1.16.5/net/minecraft/world/level/block/entity/HopperBlockEntity.html
- https://mappings.dev/1.16.5/net/minecraft/world/level/block/DispenserBlock.html
- https://mappings.dev/1.16.5/net/minecraft/world/level/LevelAccessor.html
- https://mappings.dev/1.16.5/net/minecraft/world/level/TickList.html
- https://github.com/MinecraftForge/coremods
- https://github.com/MinecraftForge/MinecraftForge/blob/1.16.x/src/main/java/net/minecraftforge/items/VanillaHopperItemHandler.java
