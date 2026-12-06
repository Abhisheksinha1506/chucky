# Evidence audit
| Artifact | Finding |
|---|---|
| Game.xex / Game-rel.xex | original-Xbox executables (retail + release variants) |
| deploy_xbox.bat | XbCp deploy to devkit:\Chucky — devkit/modded-console build |
| Configurations/*.cfg | binary config; readable strings: "Vicious Cycle Software", "Engine 2.6", "x360" |
| Games/*.gam | binary game entry definition |
| .loc eng files (referenced in docs) | strings: "Chucky", "Loading", "New G...", "GameSetting", "DevCheatsMenu" |
| 2 .map, 4 .rgn, 6 .ls, 5 .str | level/region/loading/audio structure |

Actual binaries are not in this package — structure only.
