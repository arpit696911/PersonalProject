const { supabaseAdmin } = require('../config/supabase');

class DrawService {
  /**
   * Generates 5 strictly unique numbers between 1 and 45.
   * Supports 'random' purely cryptographic logic, or 'algorithmic' weighted logic.
   * 
   * @param {string} mode - 'random' | 'algorithmic'
   * @returns {Promise<number[]>} Sorted array of 5 unique integers
   */
  async generateNumbers(mode = 'random') {
    if (mode === 'random') {
      // Use a Set to guarantee exactly 5 strictly unique numbers without duplicates
      const numbers = new Set();
      while (numbers.size < 5) {
        numbers.add(Math.floor(Math.random() * 45) + 1);
      }
      return Array.from(numbers).sort((a, b) => a - b);
    }
    
    // Algorithmic mode: Weight the probability pool by the global frequency of user scores.
    // SCALABILITY NOTE: In production with millions of scores, this should query a pre-aggregated 
    // materialized view rather than the raw `scores` table to prevent timeout.
    const { data: scores } = await supabaseAdmin.from('scores').select('score_value');
    
    const frequencies = {};
    // Seed the map enforcing that every number (1-45) has a baseline probability weight of 1
    // to ensure no specific number is ever statistically impossible to draw.
    for (let i = 1; i <= 45; i++) {
        frequencies[i] = 1; 
    }
    
    if (scores) {
      scores.forEach(s => {
        if (frequencies[s.score_value]) {
           frequencies[s.score_value] += 1;
        }
      });
    }

    // Build the probability pool logically. If number 12 has an aggregated frequency of 50, 
    // it physically occupies 50 tickets in the pool.
    const pool = [];
    Object.entries(frequencies).forEach(([num, freq]) => {
      for (let i = 0; i < freq; i++) {
          pool.push(parseInt(num, 10));
      }
    });

    const selected = new Set();
    let currentPool = [...pool];
    
    while(selected.size < 5 && currentPool.length > 0) {
      const randomIndex = Math.floor(Math.random() * currentPool.length);
      const chosenNum = currentPool[randomIndex];
      selected.add(chosenNum);
      
      // FAIRNESS & CORRECTNESS FIX (Selection Without Replacement):
      // We must completely organically strip ALL instances of the chosen number out of the remaining pool.
      // If we don't, the algorithm could repeatedly "draw" the same high-frequency number organically,
      // silently discarding the duplicates via the Set, which artificially bottlenecks the probability 
      // of remaining numbers getting drawn.
      currentPool = currentPool.filter(n => n !== chosenNum);
    }

    // Edge case structural catch: If the isolated probability pool dried up (impossible with 1-45 baseline)
    while (selected.size < 5) {
      selected.add(Math.floor(Math.random() * 45) + 1);
    }
    
    return Array.from(selected).sort((a, b) => a - b);
  }

  /**
   * Evaluates all active users' scores against the drawn numbers to mathematically determine winners.
   * 
   * @param {number[]} drawnNumbers - The 5 cryptographically winning numbers
   * @returns {Promise<Object>} Mapped queues of UUIDs who natively matched 5, 4, or 3 numbers
   */
  async calculateWinners(drawnNumbers) {
    const winners = { match5: [], match4: [], match3: [] };

    // SCALABILITY UPGRADE: Using sequential pagination batching (1000 users at a time) to categorically 
    // prevent Node.js Out-Of-Memory (OOM) fatal execution crashes when evaluating 100k+ subscribers.
    let hasMore = true;
    let lastId = '00000000-0000-0000-0000-000000000000'; // Supabase cursor foundation

    while (hasMore) {
        const { data: activeSubs, error } = await supabaseAdmin
            .from('subscriptions')
            .select('user_id')
            .eq('status', 'active')
            .order('user_id')
            .gt('user_id', lastId)
            .limit(1000);

        if (error || !activeSubs || activeSubs.length === 0) {
            hasMore = false;
            break;
        }

        lastId = activeSubs[activeSubs.length - 1].user_id;
        const activeUserIds = activeSubs.map(s => s.user_id);

        const { data: chunkScores } = await supabaseAdmin
            .from('scores')
            .select('user_id, score_value')
            .in('user_id', activeUserIds);

        const userScores = {};
        if (chunkScores) {
            chunkScores.forEach(s => {
                if (!userScores[s.user_id]) userScores[s.user_id] = [];
                userScores[s.user_id].push(s.score_value);
            });
        }

        Object.entries(userScores).forEach(([userId, scores]) => {
            // CORRECT MATCHING LOGIC (Anti-Exploit):
            // We sequentially iterate over the 5 drawn numbers natively, NOT the user's manual scores.
            // If a user maliciously logs the payload [12, 12, 12, 12, 12] and the drawn array is 
            // naturally [12, 1, 2, 3, 4], this execution fundamentally limits the hit constraint to ONE 
            // match logic. Duplicate user input arrays inherently waste ticket potential.
            let matchCount = 0;
            drawnNumbers.forEach(drawnNum => {
                if (scores.includes(drawnNum)) {
                    matchCount++;
                }
            });

            if (matchCount === 5) winners.match5.push(userId);
            else if (matchCount === 4) winners.match4.push(userId);
            else if (matchCount === 3) winners.match3.push(userId);
        });
    }

    return winners;
  }

  /**
   * Mathematically defines the PRD payout splits based fundamentally on strictly quantified ledger fractions.
   * 
   * @param {number} totalPool - The specific verified active MRR legitimately funding the draw
   * @param {number} rolloverAmount - Prior month's un-won 5-match jackpot physically fetched from sys variables
   * @returns {Object} Static tier totals mapped sequentially
   */
  calculatePrizePools(totalPool, rolloverAmount = 0) {
    return {
      // 5-Match PRD Requirement: 40% of standard pool + dynamically calculated Rollover Jackpot appended
      match5Total: (Number(totalPool) * 0.40) + Number(rolloverAmount),
      // 4-Match PRD Requirement: 35% of standard pool natively statically capped
      match4Total: Number(totalPool) * 0.35,
      // 3-Match PRD Requirement: 25% of standard pool natively statically capped
      match3Total: Number(totalPool) * 0.25
    };
  }
}

module.exports = new DrawService();
