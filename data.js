/* المواضيع والأسئلة كما هي في بنك الأسئلة. exams = الاختبارات (فاينل/ميد) المذكورة في الملف لكل موضوع. */
(function (root) {
  const E = root.E;
  const G1 = { s: [60, 165], t: [240, 50], x: [500, 50], y: [240, 280], z: [500, 280] };
  const G3 = { a: [50, 170], b: [200, 45], c: [410, 85], d: [200, 290], e: [555, 170] };
  const G4 = { a: [90, 60], b: [300, 40], c: [510, 60], g: [300, 165], f: [90, 285], e: [300, 295], d: [510, 285] };
  const G5 = { a: [40, 165], b: [150, 50], c: [300, 50], d: [450, 50], e: [560, 165], f: [450, 280], g: [300, 280], h: [150, 280], i: [235, 165] };
  const GK1 = { a: [90, 50], b: [510, 50], e: [300, 165], c: [90, 280], d: [510, 280] };
  const GK2 = { a: [80, 60], b: [300, 50], c: [520, 60], d: [190, 280], e: [450, 280] };
  const GF = { 1: [50, 165], 2: [200, 50], 5: [390, 50], 3: [200, 280], 4: [390, 165], 6: [550, 165] };
  root.GEO = { G1, G3, G4, G5, GK1, GK2, GF };

  const topics = [
    { id: 'loops', name: 'Asymptotic Analysis', ar: 'تحليل اللوبات', prob: '40–60%', exams: ['Mid Fall 2020', 'Final Spring 2021', 'Final Winter 2023', 'Mid Fall 2025', 'Final Fall 2025 CFE', 'ميد هذا الترم'],
      recipe: ['كل `for` تصير مجموع `∑`، والمتداخلة تنضرب.', 'عدد مرات اللوب `= last − first + 1`.', 'اللوبات اللي ورا بعض تنجمع، وناخذ الأكبر.', 'القسمة على 2 كل مرة تعني `log₂ n`.'], trap: 'إذا الحد `C` ثابت فالنتيجة `Θ(n)` مو `Θ(n²)`، حتى لو فيه لوبين متداخلين.' },
    { id: 'dijkstra', name: 'Dijkstra', ar: 'أقصر مسار', prob: '85–95%', exams: ['Final Fall 2020', 'Final Spring 2021', 'Final Winter 2023', 'Final Winter 2023 MakeUp', 'Final Fall 2025'],
      recipe: ['المصدر `0` والباقي `∞`.', 'اختر أصغر مسافة برا `V_T` وثبّتها.', 'لكل جار: `d[u] + w` إذا أصغر حدّث واكتب الأب.', 'كرر لين تدخل كل النقاط.'], trap: 'لا تكتب وزن السهم لحاله. دايم اجمعه مع مسافة النقطة اللي اخترتها.' },
    { id: 'kruskal', name: 'Kruskal MST', ar: 'أصغر شجرة ممتدة', prob: '65–80%', exams: ['Final Fall 2020', 'Final Winter 2023 MakeUp', 'Final Fall 2025 CFE'],
      recipe: ['رتب الـ edges من الأصغر.', 'الطرفين من مجموعتين مختلفة: `ACCEPT`.', 'الطرفين من نفس المجموعة: `REJECT` لأنه cycle.', 'وقف عند `n − 1` edges.'], trap: 'اكتب الـ edges المرفوضة في الجدول بعد، عليها درجات.' },
    { id: 'coinrow', name: 'Coin-Row DP', ar: 'صف العملات', prob: '65–80%', exams: ['Final Fall 2025', 'Final Fall 2025 CFE', 'ميد هذا الترم'],
      recipe: ['`F[0]=0` و `F[1]=C[1]`.', '`F[i] = max(C[i] + F[i−2], F[i−1])`.', 'ارجع من الآخر: تغيّرت القيمة يعني العملة مأخوذة، وانقز خانتين.'], trap: 'السؤال يبي القيمة والعملات المختارة. لا توقف عند الرقم.' },
    { id: 'horspool', name: 'Horspool', ar: 'مطابقة النصوص', prob: '40–60%', exams: ['Final Summer 2018', 'Final Winter 2023 MakeUp', 'Final Fall 2025'],
      recipe: ['`t(c) = m − 1 − last(c)`، و `last(c)` آخر مكان للحرف بدون ما نحسب الحرف الأخير.', 'الحرف غير الموجود ياخذ `m`.', 'قارن من اليمين.', 'الإزاحة حسب حرف النص تحت آخر خانة دايم.'], trap: 'الإزاحة مو حسب الحرف اللي ما طابق. هي حسب الحرف تحت آخر خانة في الـ pattern.' },
    { id: 'bm', name: 'Boyer-Moore', ar: 'مطابقة بجدولين', prob: '40–60%', exams: ['Final Winter 2023 MakeUp', 'Final Fall 2025', 'ميد هذا الترم'],
      recipe: ['`t₁` نفس جدول Horspool.', '`d₂(k)`: وين تكررت آخر `k` حروف وقبلها حرف مختلف؟', '`d₁ = max(t₁(c) − k, 1)` والحرف هو اللي ما طابق.', 'الإزاحة `max(d₁, d₂)`، وإذا `k = 0` ناخذ `d₁` بس.'], trap: 'هنا الحرف هو اللي صار عنده الاختلاف، عكس Horspool.' },
    { id: 'subset', name: 'Backtracking: Subset-Sum', ar: 'مجموعة بمجموع محدد', prob: '85–95%', exams: ['Final Fall 2025', 'Final Fall 2025 CFE'],
      recipe: ['يسار: خذ الرقم. يمين: اتركه.', 'قصّ الفرع إذا `s > d`.', 'قصّ الفرع إذا `s + rem < d`.', '`s = d` حل. كمّل إذا السؤال قال ALL.'], trap: 'اقرأ السؤال: `ALL` تكمل للآخر، و `FIRST` توقف عند أول حل.' },
    { id: 'np', name: 'P, NP, NP-Complete', ar: 'تصنيف المسائل', prob: '85–95%', exams: ['Final Fall 2025', 'Final Fall 2025 CFE'],
      recipe: ['`P`: حل بوقت polynomial بخوارزمية deterministic.', '`NP`: تحقق بوقت polynomial، أو حل nondeterministic.', '`NPC`: داخل NP، وكل مسائل NP تتحول لها.', 'لو انحلت وحدة NPC بوقت polynomial يصير `P = NP`.'], trap: 'NP ما تعني not polynomial. معناها nondeterministic polynomial.' },
    { id: 'bip', name: 'Bipartite Matching', ar: 'أقصى توصيل', prob: '85–95%', exams: ['Final Fall 2020', 'Final Spring 2021'],
      recipe: ['ابدأ من نقطة فاضية فوق.', 'عادي، مرتبط، عادي، مرتبط، لين توصل فاضية تحت.', 'اقلب المسار: المرتبط ينشال والعادي ينضاف.', 'كل مسار يزيد `|M|` واحد.'], trap: 'المسار لازم يبدأ وينتهي بنقطة فاضية، وإلا ما يزيد شي.' },
    { id: 'stable', name: 'Stable Marriage', ar: 'الزواج المستقر', prob: '20–40%', exams: ['Final Fall 2020', 'Final Spring 2021'],
      recipe: ['الرجل يعرض بالترتيب.', 'الفاضية تقبل دايم.', 'المرتبطة تبدّل بس للأعلى في قائمتها.', 'الناتج أحسن شي للطرف اللي يعرض.'], trap: 'المقارنة من قائمة البنت، مو من قائمة الرجل.' },
    { id: 'counting', name: 'Distribution Counting', ar: 'ترتيب بالعد', prob: '20–40%', exams: ['Final Fall 2025 CFE', 'ميد هذا الترم'],
      recipe: ['عد التكرار.', 'اجمع تراكمي وطلع `D`.', 'امش من اليمين: `D[j]−−` ثم حط الرقم في `S[D[j]]`.'], trap: 'نقّص أول ثم حط. لو حطيت أول بيطلع كل شي مزحوف خانة.' },
    { id: 'hash', name: 'Hashing', ar: 'Folding و Probing', prob: '20–40%', exams: ['Final Winter 2023', 'ميد هذا الترم'],
      recipe: ['`A=0` مو `1`.', 'اجمع أرقام الحروف، ثم اجمع خانات الناتج لين رقم واحد.', 'مليانة؟ امش `+1` لين تلقى فاضية.'], trap: 'ميد هذا الترم كان Quadratic: الخطوات `1, 4, 9` مو `1, 2, 3`. انتبه أي نوع مطلوب.' },
    { id: 'flow', name: 'Maximum Flow', ar: 'أقصى تدفق', prob: '85–95%', exams: ['Final Fall 2025 CFE'],
      recipe: ['دور مسار من المصدر للنهاية فيه سعة.', '`Δ` = أصغر سعة باقية في المسار.', 'زد `Δ` على كل سهم، وكرر.', 'تأكد: `max flow = min cut`.'], trap: 'السعة الباقية هي `capacity − flow`، مو السعة الأصلية.' },
    { id: 'bb', name: 'Branch & Bound Knapsack', ar: 'الشنطة بالحدود', prob: '65–80%', exams: ['Final Fall 2025 CFE'],
      recipe: ['رتب بـ `v/w` من الأعلى.', '`ub = v + (W − w) × r`، و `r` هي `v/w` للعنصر الجاي.', 'فك الفرع صاحب أعلى `ub`.', 'قص إذا الوزن زاد، أو `ub` مو أحسن من الحل اللي عندك.'], trap: 'الـ `v/w` في المعادلة حق العنصر الجاي، مو اللي قررت فيه.' },
    { id: 'change', name: 'Change-Making DP', ar: 'أقل عدد عملات', prob: '65–80%', exams: ['Final Fall 2025'],
      recipe: ['`F[0] = 0`.', '`F[i] = min(F[i − d]) + 1` لكل عملة `d ≤ i`.', 'ارجع من الآخر واطرح العملة المختارة.'], trap: 'لا تاخذ أكبر عملة على طول. هنا `7+1+1` ثلاث عملات، و `4+5` ثنتين.' },
    { id: 'lp', name: 'Linear Programming', ar: 'أكبر قيمة بالرسم', prob: '40–60%', exams: ['Final Winter 2023 MakeUp'],
      recipe: ['كل شرط يصير خط: خذ منه نقطتين، مرة `x = 0` ومرة `y = 0`.', 'جرّب `(0,0)` في الشرط: صح نظلل جهتها، غلط نظلل الثانية.', 'طلع زوايا المنطقة المشتركة، والتقاطع حله بالمعادلتين.', 'عوّض كل زاوية في `z` وخذ الأكبر.'], trap: 'إذا الخط يمر على `(0,0)` جرّب `(1,0)` بدالها. وإذا المنطقة مفتوحة و `z` يكبر فيها، الجواب `UNBOUNDED` مو أكبر زاوية.' },
    { id: 'iter', name: 'Iterative Improvement', ar: 'أسئلة نظرية', prob: '40–60%', exams: ['Final Fall 2025'],
      recipe: ['يبدأ من `feasible solution`.', 'يحسّنه بتغيير صغير مسموح.', 'يوقف لما ما يبقى تغيير يحسّنه.', 'أمثلته: `LP` و `Max-Flow` و `Matching` و `Stable Marriage`.'], trap: 'الـ `feasible` معناه يحقق كل الشروط، مو معناه الأحسن. والحل اللي يوقف عنده ممكن يكون `local` مو `global`.' },
    { id: 'activity', name: 'Activity Selection', ar: 'اختيار الأنشطة', prob: '20–40%', exams: ['Final Fall 2020'],
      recipe: ['مرتبة حسب النهاية `f`.', 'خذ `a₁` دايم.', 'خذ اللي بعده إذا `s[m] ≥ f[k]`، و `k` آخر نشاط اخترته.'], trap: 'قارن البداية بنهاية آخر نشاط اخترته، مو آخر نشاط مريت عليه.' },
    { id: 'huffman', name: 'Huffman', ar: 'شجرة الترميز', prob: '20–40%', exams: ['Final Summer 2018'],
      recipe: ['رتب من الأصغر.', 'ادمج أصغر اثنين ورجّع المجموع للقائمة.', 'يسار `0` ويمين `1`.', 'المتوسط: اضرب كل `freq` في طول كوده، واجمع، واقسم على المجموع الكلي.'], trap: 'بعد كل دمج أعد الترتيب. الناتج ممكن ما يكون الأصغر.' }
  ];
  const DJ = (v) => `Apply Dijkstra’s algorithm to find the shortest path from source ${v} to all other vertices. Fill the table at each iteration showing the selected vertex, updated distances and final shortest paths.`;
  const KR = 'Apply Kruskal’s algorithm to find the MST. Sort all edges in nondecreasing order, check cycle formation at each step, and compute the total MST weight.';
  const LP = 'Perform a formal asymptotic time-complexity analysis by converting the loops into summations and simplifying step by step.';
  const STR = (a, P, T) => `Using the ${a} algorithm, construct the shift table(s) for P = "${P}" (m = ${P.length}) and trace the search in T = "${T}" (n = ${T.length}). Show every alignment and shift applied.`;
  const DNA = 'TTATAGATCTCGTATTCTTTTATAGATCTCCTATTCTT';
  const Q = [];
  const q = (id, topic, title, src, marks, text, build, exact) => Q.push({ id, topic, title, src, marks, text, build, exact });

  q('dijkstra-1', 'dijkstra', 'Directed, 5 vertices (s, t, x, y, z)', 'Fall 2025 Final Q3', '10', DJ('s'), () => E.dijkstra({ directed: true, src: 's', nodes: G1, edges: [['s', 't', 10], ['s', 'y', 5], ['t', 'x', 1], ['t', 'y', 2, 26], ['y', 't', 3, 26], ['y', 'x', 9], ['y', 'z', 2], ['x', 'z', 4, 26], ['z', 'x', 6, 26], ['z', 's', 7, 0, .3]] }), [2, 'مرة فاينل ومرة سلايد Lecture 18']);
  q('dijkstra-2', 'dijkstra', 'Undirected, 5 vertices (s, t, x, y, z)', 'Winter 2023 Final Q3(b)', '6', DJ('s'), () => E.dijkstra({ src: 's', nodes: G1, edges: [['s', 't', 10], ['s', 'y', 5], ['t', 'x', 1], ['t', 'y', 2, 0, .3], ['y', 'x', 9], ['y', 'z', 2], ['x', 'z', 4], ['s', 'z', 7, 0, .7]] }));
  q('dijkstra-3', 'dijkstra', 'Directed, 5 vertices (a..e)', 'Fall 2020 Final Q7', '10', DJ('a'), () => E.dijkstra({ directed: true, src: 'a', nodes: G3, edges: [['a', 'b', 10], ['a', 'd', 30], ['a', 'e', 100, 0, .55], ['b', 'c', 50], ['d', 'c', 20, 0, .3], ['d', 'e', 60], ['c', 'e', 10]] }));
  q('dijkstra-4', 'dijkstra', 'Directed, 7 vertices (a..g)', 'Spring 2021 Final Q2', '20', DJ('b'), () => E.dijkstra({ directed: true, src: 'b', nodes: G4, edges: [['a', 'b', 4], ['b', 'c', 2], ['b', 'g', 1], ['c', 'g', 3], ['c', 'd', 10], ['g', 'a', 2], ['a', 'f', 5], ['g', 'f', 8], ['g', 'e', 4], ['g', 'd', 2], ['d', 'e', 6], ['e', 'f', 1]] }));
  q('dijkstra-5', 'dijkstra', 'Undirected, 9 vertices (a..i)', 'Winter 2023 MakeUp Final Q3(b)', '8', DJ('a'), () => E.dijkstra({ src: 'a', nodes: G5, edges: [['a', 'b', 4], ['a', 'h', 8], ['b', 'h', 11], ['b', 'c', 8], ['h', 'i', 7], ['h', 'g', 1], ['c', 'i', 2], ['i', 'g', 6], ['g', 'f', 2], ['c', 'f', 4], ['c', 'd', 7], ['d', 'f', 14], ['d', 'e', 9], ['e', 'f', 10]] }));
  q('subset-1', 'subset', 'S = {2,4,7,9,11}, d = 13 (ALL)', 'Fall 2025 Final Q6', '12', 'Apply Backtracking to solve Subset-Sum for S = {2, 4, 7, 9, 11} and d = 13. Find ALL valid subsets. Trace the state-space tree showing the pruning conditions.', () => E.subsetSum({ S: [2, 4, 7, 9, 11], d: 13 }));
  q('subset-2', 'subset', 'S = {1,5,7,9}, d = 10 (FIRST)', 'Fall 2025 CFE Final Q5(a)', '8', 'Apply Backtracking to solve Subset-Sum for S = {1, 5, 7, 9} and d = 10. Stop after finding the FIRST solution. Trace the state-space tree showing the pruning conditions.', () => E.subsetSum({ S: [1, 5, 7, 9], d: 10, first: true }));
  q('np-1', 'np', 'اشرح P و NP و NP-Complete', 'Fall 2025 Final Q5', '10', 'Explain the concept of problem classification based on time complexity and decidability, and use it to describe the complexity classes P, NP, and NP-Complete.', () => E.venn([
    ['السؤال مقالي. عندك 5 نقاط، وكل نقطة لها كلمة مفتاحية يدور عليها المصحح. نمشي عليها وحدة وحدة.', '', ''],
    ['النقطة 1: هل فيه خوارزمية أصلًا؟ `Decidable` فيه، و `Undecidable` ما فيه. وإذا فيه، هل وقتها `O(n^k)`؟ هذي `Tractable`، وغيرها `Intractable`.', 'all', '**Decidability & tractability:** decidable vs. undecidable; polynomial time O(n^k) is tractable, super-polynomial is intractable.'],
    ['النقطة 2: `P` فيها المسائل اللي ننحلها بوقت polynomial بخوارزمية عادية `deterministic`. مثل الترتيب وأقصر مسار و MST.', 'p', '**Class P:** decision problems solvable in polynomial time by a deterministic algorithm (sorting, shortest path, MST, 2-SAT).'],
    ['النقطة 3: `NP` فيها المسائل اللي لو أحد عطاك الحل تتأكد منه بسرعة. وكل `P` داخل `NP`، يعني `P ⊆ NP`.', 'np', '**Class NP:** solvable in polynomial time by a nondeterministic algorithm, i.e. a candidate solution can be verified in polynomial time. P ⊆ NP.'],
    ['النقطة 4: `NP-Complete` أصعب مسائل `NP`. لها شرطين: هي داخل `NP`، وكل مسألة في `NP` تتحول لها بوقت polynomial.', 'npc', '**NP-Complete:** X is NPC iff (1) X ∈ NP and (2) every Y ∈ NP is polynomial-time reducible to X (Y ≤p X). Examples: 3-SAT, Clique, Hamiltonian circuit, TSP decision, Subset-Sum.'],
    ['النقطة 5: السؤال المفتوح. لو انحلت مسألة `NPC` وحدة بوقت polynomial، تنهار الدوائر كلها ويصير `P = NP`.', 'eq', '**Open question:** if any single NP-Complete problem is solved in polynomial time, then P = NP.']
  ], 'P = solve fast, NP = verify fast, NPC = in NP + every NP problem reduces to it'));
  q('np-2', 'np', 'مطابقة: Limitations & String Matching', 'Fall 2025 CFE Final Q6', '2', 'Match each statement with the correct option: a. Boyer-Moore, b. NP class, c. Slower, d. P class, e. Horspool, f. Faster, g. NP-Complete, h. None.', () => E.statements({ intro: 'نقرا الجملة وندور الكلمة المفتاحية فيها. نمشي عليها بالترتيب.', items: [
    { q: 'Brute Force algorithm is ____ than Boyer-Moore algorithm.', a: 'c. Slower', why: 'الـ `Brute Force` يزيح خانة وحدة كل مرة، فهو أبطأ: `Slower`.' },
    { q: '____ is useful for large alphabets due to its efficiency.', a: 'e. Horspool', why: '`large alphabets` تعني إزاحات كبيرة من جدول واحد بسيط: `Horspool`.' },
    { q: '____ is a class of decision problems solvable in polynomial time by (deterministic) algorithms.', a: 'd. P class', why: 'الكلمة المفتاحية `deterministic`: هذا تعريف `P`.' },
    { q: '____ is more preferable due to its simplicity compared to ____.', a: 'e. Horspool / a. Boyer-Moore', why: '`simplicity`: الـ `Horspool` جدول واحد، والـ `Boyer-Moore` جدولين.' },
    { q: '____ is the hardest class in NP.', a: 'g. NP-Complete', why: '`hardest in NP` دايم `NP-Complete`.' },
    { q: '____ is a class of decision problems solvable by nondeterministic polynomial algorithms.', a: 'b. NP class', why: 'الكلمة المفتاحية `nondeterministic`: هذا تعريف `NP`.' },
    { q: 'Some researchers believe that ____ is an improper (⊆) subset of ____.', a: 'd. P class / b. NP class', why: 'العلاقة المعروفة: `P ⊆ NP`.' },
    { q: 'A sorting algorithm is an example of ____ as it can be solved in polynomial time deterministically.', a: 'd. P class', why: 'الترتيب ينحل بـ `O(n log n)` وهذا polynomial، يعني `P`.' }] }));
  q('flow-1', 'flow', '6 vertices, source 1, sink 6', 'Fall 2025 CFE Final Q4', '10', 'Find the maximum flow from source 1 to sink 6 using the informal augmenting-path method. Show each path, its bottleneck Δ, the final flow value and the minimum cut.', () => E.maxFlow({ nodes: GF, s: '1', t: '6', edges: [['1', '2', 5], ['1', '3', 6], ['2', '5', 2], ['2', '4', 4], ['3', '4', 7], ['5', '6', 4], ['4', '6', 8]], paths: [['1', '2', '5', '6'], ['1', '2', '4', '6'], ['1', '3', '4', '6']] }));
  q('bip-1', 'bip', 'يبدأ من M₁ = {(1,5)}', 'Fall 2020 Final Q4 & Spring 2021 Final Q5(b)', '16 / 8', 'Apply the maximum bipartite matching iterative improvement algorithm starting from M₁ = {(1,5)}. Show every augmenting path, the flipped edges, and the final maximum matching.', () => E.bipartite({ V1: ['1', '2', '3'], V2: ['4', '5', '6'], edges: [['1', '5'], ['1', '6'], ['2', '5'], ['3', '4'], ['3', '5']], init: [['1', '5']], paths: [['3', '5', '1', '6'], ['2', '5', '3', '4']] }), [2, 'نفس السؤال في فاينلين']);
  q('kruskal-1', 'kruskal', '5 vertices with center e', 'Fall 2025 CFE Final Q3', '6', KR, () => E.kruskal({ nodes: GK1, edges: [['a', 'b', 5], ['a', 'e', 2], ['b', 'e', 3], ['a', 'c', 7], ['b', 'd', 6], ['c', 'e', 4], ['d', 'e', 5], ['c', 'd', 4]] }));
  q('kruskal-2', 'kruskal', '5 vertices (a..e)', 'Winter 2023 MakeUp Final Q3', '6', KR, () => E.kruskal({ nodes: GK2, edges: [['a', 'b', 3], ['b', 'c', 4], ['a', 'd', 7], ['b', 'd', 2], ['c', 'd', 5], ['c', 'e', 6], ['d', 'e', 4]] }));
  q('kruskal-3', 'kruskal', 'أوزان سالبة', 'Fall 2020 Final Q3(b)', '4', KR + ' Part (a): Do Prim’s and Kruskal’s algorithms work properly with negative edge weights?', () => {
    const r = E.kruskal({ nodes: GK2, edges: [['a', 'b', -2], ['b', 'c', 3], ['a', 'd', 5], ['b', 'd', -4], ['c', 'd', 4], ['c', 'e', 6], ['d', 'e', 1]] });
    r.add('الفقرة (a): نعم، الاثنين يشتغلون مع السالب. لأنهم يعتمدون على ترتيب الأوزان، مو على إنها موجبة. (Dijkstra هو اللي يخرب مع السالب.)'); r.answer = 'Part (a): YES. ' + r.answer; return r;
  });
  q('bb-1', 'bb', 'W = 5, 4 items', 'Fall 2025 CFE Final Q5(b)', '10', 'Solve the 0-1 Knapsack problem with W = 5 using Branch-and-Bound. Items (w, v): 1 (2, $5), 2 (1, $4), 3 (3, $8), 4 (2, $7). Sort by v/w, then compute ub = v + (W − w) × (vᵢ₊₁/wᵢ₊₁) at each node.', () => E.knapsackBB({ W: 5, items: [[2, 5], [1, 4], [3, 8], [2, 7]] }));
  q('change-1', 'change', 'n = 9, D = {1,4,5,7}', 'Fall 2025 Final Q2(b)', '8', 'Apply the DP Change-Making algorithm to find the minimum number of coins for n = 9 using D = {1, 4, 5, 7}. Show the DP table F[0..9] and list the chosen coins.', () => E.change({ D: [1, 4, 5, 7], n: 9 }));
  const CR = C => `There are 6 coins in a row: C = [${C.join(', ')}]. Pick coins to maximize the total value such that no two adjacent coins are chosen. Fill the DP table F[0..6] and state the selected coins.`;
  q('coinrow-1', 'coinrow', 'C = [4,9,3,8,5,7]', 'Fall 2025 Final Q2(a)', '8', CR([4, 9, 3, 8, 5, 7]), () => E.coinRow({ C: [4, 9, 3, 8, 5, 7] }));
  q('coinrow-2', 'coinrow', 'C = [5,1,9,10,9,2]', 'Fall 2025 CFE Final Q2(a)', '6', CR([5, 1, 9, 10, 9, 2]), () => E.coinRow({ C: [5, 1, 9, 10, 9, 2] }));
  const str = (id, tp, t, P, T, src, mk, ex) => q(id, tp, t, src, mk, STR(tp === 'bm' ? 'Boyer-Moore' : 'Horspool', P, T), () => E.strMatch({ P, T, bm: tp === 'bm' }), ex);
  str('horspool-1', 'horspool', 'BAOBAB', 'BAOBAB', 'BARD_LOVED_BAOBAB_BANANAS', 'Fall 2025 Final Q1(b)', '8');
  str('horspool-2', 'horspool', 'DNA: TCCTATTCTT', 'TCCTATTCTT', DNA, 'Winter 2023 MakeUp Final Q1(a)', '8');
  str('horspool-3', 'horspool', 'DNA: GBAGAGAG', 'GBAGAGAG', 'GCATCGCAGAGAGTATACAGTACG', 'Summer 2018 Final Q1', '10');
  str('bm-1', 'bm', 'BAOBAB', 'BAOBAB', 'BESS_KNEW_ABOUT_BAOBABS', 'Fall 2025 Final Q1(a)', '10', [2, 'مرة فاينل ومرة سلايد 42']);
  str('bm-2', 'bm', 'DNA: TCCTATTCTT', 'TCCTATTCTT', DNA, 'Winter 2023 MakeUp Final Q1(b)', '10');

  const rowsOf = (n, c) => Array(n).fill(c);
  q('loops-1', 'loops', 'Mystery(C, v, n)', 'Fall 2020 Mid Q4, Fall 2025 Mid Q5, ميد هذا الترم Q3', '10', LP + ' (C is any constant number)', () => E.loops({
    code: ['for i = 0 to C do', '    m[n][i] = i', 'for i = n-1 to 1 step -1 do', '    for j = 0 to C do', '        if (v[i] > j || m[i+1][j] < 1 + m[i][j-v[i]])', '            then m[i][j] = m[i+1][j]', '        else m[i][j] = 1 + m[i][j-v[i]]', 'return m'],
    dots: [{ label: 'اللوب الأول: C + 1', rows: [5] }, { label: 'اللوب المتداخل: (n − 1) صف، كل صف C + 1', rows: rowsOf(5, 5) }],
    steps: [['لا تخاف من شكل الكود. اللي داخل الـ `if` كله وقت ثابت `1`. ندور اللوبات بس.', [], 0, ''],
      ['اللوب الأول من `0` إلى `C`: عدد مراته `C + 1` مو `C`.', [0, 1], 1, 'T(n) = S(i=0,C) 1 + …'],
      ['اللوب الثاني ينزل من `n−1` إلى `1`. النزول ما يفرق، نكتبه عادي من `1` إلى `n−1`، وداخله `j` من `0` إلى `C`.', [2, 3, 4, 5, 6], 2, 'T(n) = S(i=0,C) 1 + S(i=1,n−1) S(j=0,C) 1'],
      ['نحل من الداخل: مجموع `j` يعطي `C + 1`.', [3], 2, '= (C + 1) + S(i=1,n−1) (C + 1)'],
      ['`C + 1` ما فيها `i`، فتنضرب في عدد المرات `n − 1`.', [2], 2, '= (C + 1) + (C + 1)(n − 1)'],
      ['ناخذ `(C + 1)` عامل مشترك: `1 + n − 1 = n`.', [], 2, '= n(C + 1)'],
      ['`C` رقم ثابت، يعني النتيجة خطية.', [], 2, 'T(n) = n(C + 1) ∈ Θ(n)']], answer: 'T(n) = n(C + 1) ∈ Θ(n), since C is constant' }), [3, 'نفس السؤال في 3 ميدات']);
  q('loops-2', 'loops', 'MatrixPuzzle(C, w, n)', 'Fall 2025 CFE Final Q1(b)', '4', LP, () => E.loops({
    code: ['for i = 0 to C do  m[1][i] = i', 'for i = 2 to n do', '    for j = 0 to C do', '        m[i][j] = min(m[i-1][j], 1 + m[i][j-w[i]])'],
    dots: [{ label: 'اللوب الأول: C + 1', rows: [5] }, { label: 'المتداخل: (n − 1) صف، كل صف C + 1', rows: rowsOf(5, 5) }],
    steps: [['هذا نفس `Mystery` بالضبط، بس اللوب الخارجي من `2` إلى `n` بدل النزول.', [], 0, ''],
      ['الأول من `0` إلى `C`: `C + 1` مرة.', [0], 1, 'T(n) = S(i=0,C) 1 + …'],
      ['الخارجي من `2` إلى `n`: عدده `n − 2 + 1 = n − 1`. والداخلي `C + 1`.', [1, 2, 3], 2, 'T(n) = S(i=0,C) 1 + S(i=2,n) S(j=0,C) 1'],
      ['نضرب ونجمع، وناخذ `(C + 1)` عامل مشترك.', [], 2, '= (C + 1) + (n − 1)(C + 1) = n(C + 1)'],
      ['`C` ثابت، فالنتيجة `Θ(n)`.', [], 2, 'T(n) = n(C + 1) ∈ Θ(n)']], answer: 'T(n) = n(C + 1) ∈ Θ(n)' }));
  q('loops-3', 'loops', 'Halving while + nested for', 'Winter 2023 Final Q5(a)', '4', LP, () => E.loops({
    code: ['i ← n', 'while i > 1 do', '    i ← i / 2', 'for j ← 1 to n do', '    for k ← 1 to n do', '        x ← x + 1'],
    dots: [{ label: 'while: كل مرة ينقص النص (log₂ n)', rows: [8, 4, 2] }, { label: 'المتداخل: n صفوف × n', rows: rowsOf(8, 8) }],
    steps: [['عندنا قطعتين ورا بعض، نحسب كل وحدة لحالها ثم نجمع.', [], 0, ''],
      ['الـ `while` يقسم `i` على 2 كل مرة. مثلًا `8 → 4 → 2 → 1` ثلاث خطوات، وهذا `log₂ 8`.', [0, 1, 2], 1, 'while: ⌊log₂ n⌋ ∈ Θ(log n)'],
      ['اللوبين المتداخلين كل واحد `n` مرة، فتنضرب.', [3, 4, 5], 2, 'S(j=1,n) S(k=1,n) 1 = n² ∈ Θ(n²)'],
      ['نجمع القطعتين، والأكبر يفوز.', [], 2, 'T(n) = log₂ n + n² ∈ Θ(n²)']], answer: 'T(n) = log₂ n + n² ∈ Θ(n²)' }));
  q('loops-4', 'loops', 'Dependent triangular loop', 'Winter 2023 Final Q5(b)', '4', LP, () => E.loops({
    code: ['for i ← 1 to n do', '    for j ← 1 to i do', '        sum ← sum + 1'],
    dots: [{ label: 'الصف i فيه i نقطة: مثلث', rows: [1, 2, 3, 4, 5, 6, 7, 8] }],
    steps: [['الحد الداخلي `i` مو `n`، يعني الشغل يزيد كل لفة. شكله مثلث مو مربع.', [], 0, ''],
      ['نكتب المجموعين مثل ما هم.', [0, 1, 2], 1, 'T(n) = S(i=1,n) S(j=1,i) 1'],
      ['الداخلي من `1` إلى `i` يعطي `i`.', [1], 1, '= S(i=1,n) i'],
      ['قانون لازم تحفظه: مجموع `1` إلى `n` يساوي `n(n+1)/2`. نص المربع تقريبًا.', [0], 1, '= n(n + 1) / 2 = (n² + n) / 2'],
      ['الثابت `1/2` ما يهم، الأعلى `n²`.', [], 1, 'T(n) ∈ Θ(n²)']], answer: 'T(n) = n(n + 1)/2 ∈ Θ(n²)' }));
  q('loops-5', 'loops', 'SimpleDijkstra loops', 'Spring 2021 Final Q3', '15', LP, () => E.loops({
    code: ['for i ← 0 to n-1 do  d[i] ← ∞;  visited[i] ← false', 'for i ← 0 to n-1 do', '    for j ← 0 to n-1 do  pick min unvisited u', '    for j ← 0 to n-1 do  relax edge (u, j)'],
    dots: [{ label: 'التجهيز: n', rows: [6] }, { label: 'كل لفة: n للاختيار + n للتحديث', rows: rowsOf(6, 12) }],
    steps: [['لوب تجهيز، وبعده لوب كبير داخله لوبين ورا بعض (مو داخل بعض).', [], 0, ''],
      ['التجهيز من `0` إلى `n−1`: `n` مرة.', [0], 1, 'T(n) = S(i=0,n−1) 1 + …'],
      ['داخل الكبير: لوبين جنب بعض، فنجمعهم بين قوسين.', [1, 2, 3], 2, 'T(n) = S(i=0,n−1) 1 + S(i=0,n−1) ( S(j=0,n−1) 1 + S(j=0,n−1) 1 )'],
      ['كل داخلي `n`، ومجموعهم `2n`.', [2, 3], 2, '= n + S(i=0,n−1) 2n'],
      ['نضرب `2n` في `n` لفات.', [1], 2, '= n + 2n²'],
      ['الأعلى `n²`. وهذا وقت Dijkstra بالمصفوفة، احفظه.', [], 2, 'T(n) = 2n² + n ∈ Θ(n²)']], answer: 'T(n) = 2n² + n ∈ Θ(n²)' }));
  const SM = 'Run the Gale-Shapley Stable Marriage algorithm (men propose) on the preference lists and state the final stable matching.';
  q('stable-1', 'stable', '3×3 instance', 'Fall 2020 Final Q6', '10', SM, () => E.stable({ men: { X: ['A', 'B', 'C'], Y: ['C', 'B', 'A'], Z: ['C', 'A', 'B'] }, women: { A: ['Y', 'Z', 'X'], B: ['Z', 'Y', 'X'], C: ['X', 'Y', 'Z'] } }));
  q('stable-2', 'stable', 'Gender bias (2×2)', 'Spring 2021 Final Q6', '8', SM, () => {
    const r = E.stable({ men: { M1: ['W1', 'W2'], M2: ['W2', 'W1'] }, women: { W1: ['M2', 'M1'], W2: ['M1', 'M2'] } });
    r.add('وهنا الـ gender bias: كل رجل أخذ خياره الأول، وكل بنت أخذت خيارها الأخير. لو البنات هم اللي يعرضون بينعكس الوضع.'); return r;
  });
  q('counting-1', 'counting', 'A = [15,12,15,11,12,11]', 'Fall 2025 CFE Final Q1(a)', '6', 'Apply Distribution Counting Sort to A[0..5] = [15, 12, 15, 11, 12, 11] (l = 11, u = 15). Show the frequencies, initial D[0..4], and step-by-step placement into S[0..5] from i = 5 down to 0.', () => E.counting({ A: [15, 12, 15, 11, 12, 11], l: 11, u: 15 }));
  q('hash-1', 'hash', 'HARAM, MASJID, SALE …', 'Winter 2023 Final Q1(b)', '10', 'Insert HARAM, MASJID, SALE, ZAM, EXAM, FINAL into a hash table of size m = 10. Convert each letter to its 0-based index, apply the folding method, and resolve collisions using linear probing.', () => {
    const keys = ['HARAM', 'MASJID', 'SALE', 'ZAM', 'EXAM', 'FINAL'], r = E.hashing({ keys, official: [9, 5, 3, 1, 3, 7] }), own = E.hashing({ keys });
    r.add(`ملاحظة مهمة: لو طبقت الطريقة المكتوبة في السؤال حرفيًا، \`SALE\` تطلع \`6\` و \`FINAL\` تطلع \`1\`. وقتها الجدول يصير: ${own.put.map(p => `\`${p.key}→${p.s}\``).join('، ')}. اسأل الدكتور أي طريقة يعتمد.`); r.own = own; return r;
  });
  const LPT = 'Solve the following linear programming problem geometrically. ';
  q('lp-1', 'lp', 'Max z = 3x + y (Bounded)', 'Winter 2023 MakeUp Final Q4(a)', '5', LPT + 'Maximize z = 3x + y subject to: −x + y ≤ 1, 2x + y ≤ 4, x ≥ 0, y ≥ 0.', () => E.lp({ z: [3, 1], cons: [{ a: -1, b: 1, op: '≤', c: 1 }, { a: 2, b: 1, op: '≤', c: 4 }] }));
  q('lp-2', 'lp', 'Max z = x + 2y (Unbounded)', 'Winter 2023 MakeUp Final Q4(b)', '5', LPT + 'Maximize z = x + 2y subject to: 4x ≥ y, y ≤ 3 + x, x ≥ 0, y ≥ 0.', () => E.lp({ z: [1, 2], cons: [{ t: '4x ≥ y', a: 4, b: -1, op: '≥', c: 0, pts: [[0, 0], [1, 4]] }, { t: 'y ≤ 3 + x', a: -1, b: 1, op: '≤', c: 3, pts: [[0, 3], [1, 4]] }] }));
  q('iter-1', 'iter', 'Chapter 19: 7 فقرات نظرية', 'Fall 2025 Final Q4', '8', 'Chapter 19 Iterative Improvement, theory: answer each statement.', () => E.statements({ intro: 'سبع فقرات من شابتر 19. الملف حاط الجواب الصحيح بدون الخيارات، فاحفظ الجملة نفسها.', items: [
    { q: 'Iterative Improvement is primarily used for:', a: 'Optimization problems', why: 'نحسّن الحل خطوة خطوة، يعني ندور الأحسن: `optimization`.' },
    { q: 'An Iterative Improvement algorithm always begins with:', a: 'A feasible solution', why: 'لازم يبدأ من حل مسموح `feasible`، ثم يحسّنه.' },
    { q: 'A feasible solution is:', a: 'A solution that satisfies all constraints', why: '`feasible` يعني يحقق كل الشروط، حتى لو مو الأحسن.' },
    { q: 'An Iterative Improvement algorithm terminates when:', a: 'No allowed local change improves objective', why: 'يوقف لما ما يبقى تغيير صغير يحسّن. مو بعد عدد خطوات محدد.' },
    { q: 'Local vs. global optimum issue means:', a: 'May stop at locally optimal but globally suboptimal', why: 'ممكن يوقف عند أحسن حل حوله، وفيه أحسن منه بعيد.' },
    { q: 'Slide real-world analogy for local vs. global optimum:', a: 'Highest point in a hilly area on a foggy day', why: 'مثال السلايد: ضباب وتلال. توصل قمة وتحسبها الأعلى، وفيه أعلى منها ما تشوفها.' },
    { q: 'Problems solved by Iterative Improvement:', a: 'Linear Programming, Max-Flow, Matching, Stable Marriage', why: 'أربع مسائل، وكلها عندك في الموقع: `LP` و `Max-Flow` و `Matching` و `Stable Marriage`.' }] }));
  q('activity-1', 'activity', 'Recursive selector, 7 activities', 'Fall 2020 Final Q5', '16', 'Trace Recursive-Activity-Selector(s, f, 0, 8) on the given 7 activities and output the maximum mutually compatible set.', () => E.activity({ s: [1, 3, 2, 0, 5, 8, 11], f: [3, 4, 5, 7, 9, 10, 12] }));
  q('huffman-1', 'huffman', 'a:45 b:13 c:12 d:16 e:9 f:5', 'Summer 2018 Final Q3', '15', 'Construct the Huffman tree and prefix-free codes for {a:45, b:13, c:12, d:16, e:9, f:5}. Compute the average codeword length and encode "BADFACE".', () => E.huffman({ freq: { a: 45, b: 13, c: 12, d: 16, e: 9, f: 5 }, word: 'BADFACE' }), [2, 'مرة فاينل ومرة سلايد 113']);

  topics.forEach(t => { t.count = t.exams.length; t.qs = Q.filter(x => x.topic === t.id); });
  root.EXCLUDED = ['Brute Force', 'B-Tree', 'Assembly Line', 'Matrix Chain', 'LCS', 'Coin Collecting', 'Knapsack DP & Memory Functions', 'OBST', 'Floyd', 'Prim', 'Simplex Method'];
  root.TOPICS = topics.slice().sort((a, b) => b.count - a.count || (parseInt(b.prob) - parseInt(a.prob)));
  root.QS = root.TOPICS.flatMap(t => t.qs);
})(typeof window === 'undefined' ? globalThis : window);
