// Lexicore core: v1.7 rule numbers (paint, Blood Ink, Hone, Evolving, single-letter relics). Pure C#.
namespace Lexicore.Core
{
    public static class V17
    {
        static readonly int[] Fib = { 1, 2, 3, 5, 8, 13 };

        /// <summary>Red paint: Arcana added to a word cast by the number of red tiles in it (0.5, 1, 1.5, 2.5, 4, 6.5 for 6+). Not on single-tile casts.</summary>
        public static double PaintArcana(int redTiles) => redTiles <= 0 ? 0 : Fib[System.Math.Min(redTiles, 6) - 1] * 0.5;

        /// <summary>Gold paint: gold gained when a cast holds this many gold tiles (2, 4, 6, 10, 16, 26 for 6+). Any cast, single tiles included.</summary>
        public static int PaintGold(int goldTiles) => goldTiles <= 0 ? 0 : Fib[System.Math.Min(goldTiles, 6) - 1] * 2;

        /// <summary>Blood Ink (Champion starter): HP paid for a cast with this many Blood tiles (2, 3, 5, 8, 13, 21 for 6+).
        /// The cast is refused when Hp - cost &lt;= 0. Paid after the score sequence, before damage.</summary>
        public static int BloodCost(int bloodTiles) => bloodTiles <= 0 ? 0 : new[] { 0, 2, 3, 5, 8, 13, 21 }[System.Math.Min(bloodTiles, 6)];
        public static bool CanPayBlood(int hp, int bloodTiles) => bloodTiles == 0 || hp - BloodCost(bloodTiles) > 0;

        /// <summary>Long Scroll: Arcana by word length (3: 0.5, 4: 1, 5: 1.5, 6: 2.5, 7: 4, 8+: 6.5).</summary>
        public static double ScrollArcana(int length) => length < 3 ? 0 : Fib[System.Math.Min(length, 8) - 3] * 0.5;

        public const double HoneStep = 0.5;      // rest-site Hone: weapon Arcana +0.5
        public const int HoneMax = 2;            // per weapon
        public const double HermitArcana = 8;    // Hermit's Candle: single-tile casts
        public const double ParityArcana = 1.7;  // Twin Moons
        public const int EvolveStep = 5;         // Evolving tile: +5 Spell Power per enemy killed by a cast that used it
        public const int PainterMaxTiles = 3;    // Painter mini-game
        public const double ActEventChance = 0.55;

        // Champion weapons (v1.7.3)
        public const int BloodEdgeMult = 2;          // Greatsword: Blood tiles count x2 Spell Power (in Scoring.Evaluate)
        // Greatsword crit "Rage": + missing HP to the output (in Scoring.Evaluate). No Broken, no refund. No Adrenaline passive any more.
        // Blood Ink: Blood tiles can only be used with attack weapons (WeaponKind.Attack); refuse/strip them for any other weapon.
        public static bool CanUseBlood(WeaponKind k) => k == WeaponKind.Attack;
        // Dumbbell: Might = max(1, floor(output / 5)); crit heal = min(floor(output / 2), floor(25% Max HP)). The Champion's only heal.
        public static int DumbbellMight(int output) => System.Math.Max(1, output / 5);
        public static int DumbbellCritHeal(int output, int maxHp) => System.Math.Min(output / 2, maxHp / 4);
    }
}
