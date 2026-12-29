// Lexicore core: fight definitions loaded from Data/fights.json (exported from the prototype). Pure C#.
using System.Collections.Generic;
using System.Linq;

namespace Lexicore.Core
{
    public enum FightKind { Normal, Elite, Boss }

    public sealed class FightEnemy
    {
        public int Slot;
        public string Id, Name, Art, BossPassive, Form;
        public int MaxHp, BaseHp, StartBlock, Layers, ForceField, Thorns;
        public double DamageScale = 1;     // multiply every attack value of this enemy's moves (data/enemies.json)
        public float X, Y;                 // feet position on the 1600x900 stage
    }

    public sealed class FightDef
    {
        public string Id, ActName, Pool, Background, Music;
        public int Act, Size;
        public FightKind Kind;
        public List<FightEnemy> Enemies = new List<FightEnemy>();
        public List<string> SummonedAtStart = new List<string>();
        public string RewardXp, RewardGold, RewardAfter;   // formulas / text, see fights.json _about

        /// <summary>Loads every fight from Data/fights.json.</summary>
        public static List<FightDef> FromJson(string json)
        {
            var root = MiniJson.Obj(MiniJson.Parse(json));
            var list = new List<FightDef>();
            foreach (var o in MiniJson.Arr(root["fights"]))
            {
                var f = MiniJson.Obj(o);
                var k = MiniJson.Str(f["kind"]);
                var def = new FightDef
                {
                    Id = MiniJson.Str(f["id"]), Act = MiniJson.Int(f["act"]), ActName = MiniJson.Str(f["actName"]),
                    Kind = k == "boss" ? FightKind.Boss : k == "elite" ? FightKind.Elite : FightKind.Normal,
                    Pool = MiniJson.Str(f["pool"]), Size = MiniJson.Int(f["size"]),
                    Background = MiniJson.Str(f["background"]), Music = MiniJson.Str(f["music"]),
                };
                foreach (var eo in MiniJson.Arr(f["enemies"]))
                {
                    var e = MiniJson.Obj(eo); var pos = MiniJson.Obj(MiniJson.Get(e, "position"));
                    def.Enemies.Add(new FightEnemy
                    {
                        Slot = MiniJson.Int(e["slot"]), Id = MiniJson.Str(e["id"]), Name = MiniJson.Str(e["name"]), Art = MiniJson.Str(e["art"]),
                        MaxHp = MiniJson.Int(e["maxHp"]), BaseHp = MiniJson.Int(e["baseHp"]), DamageScale = MiniJson.Num(e["damageScale"]),
                        StartBlock = MiniJson.Int(e["startBlock"]), Layers = MiniJson.Int(e["layers"]), ForceField = MiniJson.Int(e["forceField"]),
                        Thorns = MiniJson.Int(e["thorns"]), Form = MiniJson.Str(MiniJson.Get(e, "form")), BossPassive = MiniJson.Str(MiniJson.Get(e, "bossPassive")),
                        X = pos == null ? 0 : (float)MiniJson.Num(pos["x"]), Y = pos == null ? 0 : (float)MiniJson.Num(pos["y"]),
                    });
                }
                var s = MiniJson.Arr(MiniJson.Get(f, "summonedAtStart")); if (s != null) def.SummonedAtStart = s.Cast<string>().ToList();
                var r = MiniJson.Obj(f["rewards"]);
                def.RewardXp = MiniJson.Str(r["xp"]); def.RewardGold = MiniJson.Str(r["gold"]); def.RewardAfter = MiniJson.Str(r["after"]);
                list.Add(def);
            }
            return list;
        }

        /// <summary>All fights of one Act and kind, e.g. the pool to pick a normal fight of a given size from.</summary>
        public static IEnumerable<FightDef> PoolOf(IEnumerable<FightDef> all, int act, FightKind kind, int size = 0)
            => all.Where(f => f.Act == act && f.Kind == kind && (size == 0 || f.Size == size) && f.Pool != "quads");
    }
}
