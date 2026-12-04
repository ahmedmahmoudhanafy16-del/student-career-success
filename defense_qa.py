DEFENSE_QA = [
    {
        "id": "goals",
        "category": "Goals & Scope",
        "q_en": "What are the core goals of this project, and why combine classification, regression, and clustering?",
        "q_ar": "إيه هي أهداف المشروع الأساسية، وليه جمعنا بين التصنيف والانحدار والتجميع (Clustering)؟",
        "a_en": (
            "The project answers three complementary questions from 50,000 student profiles before graduation: "
            "(1) Classification — predict whether a student will be Placed or Not Placed (Decision Tree, Gaussian Naive Bayes, Neural Network); "
            "(2) Regression — estimate expected Starting Salary in USD from Resume Score among placed graduates; and "
            "(3) Unsupervised Clustering — group students into readiness cohorts via K-Means (K=2) so universities can intervene early before interviews begin."
        ),
        "a_ar": (
            "المشروع بيجاوب على 3 أسئلة متكاملة من بيانات 50,000 طالب قبل التخرج: "
            "(1) التصنيف: نتوقع الطالب هيتوظف ولا لأ باستخدام Decision Tree و Naive Bayes و Neural Network؛ "
            "(2) الانحدار الخطي: نقدر الراتب المبدئي المتوقع بالدولار للطلبة المتوظفين بناءً على Resume Score؛ "
            "(3) التجميع (K-Means): نقسم الطلبة لمجموعتين (جاهز لسوق العمل vs محتاج تأهيل) من غير ليبلز مسبقة علشان الجامعة تتدخل بدري."
        ),
        "evidence": "50,000 rows · 39,040 Placed (78.08%) · 10,960 Not Placed (21.92%)",
    },
    {
        "id": "leakage",
        "category": "Data & Features",
        "q_en": "Why did you drop Company_Tier, Career_Field, Placement_Mode, Starting_Salary_USD, and Student_ID?",
        "q_ar": "اشمعنى شلنا أعمدة Company_Tier و Career_Field و Placement_Mode و Starting_Salary_USD و Student_ID؟",
        "a_en": (
            "Student_ID is a unique row identifier (ST000001..ST050000) with zero generalization value. "
            "The other four columns are post-placement outcomes — they only exist after a student is hired (e.g., Not Placed students have Starting_Salary_USD = $0, Career_Field = 'Not Placed', Company_Tier = 'No Company'). "
            "Starting_Salary_USD alone has r = 0.9499 with Placement_Status. Keeping it gives an artificial 100.0% accuracy via data leakage, which would fail completely on real graduating students."
        ),
        "a_ar": (
            "عمود Student_ID مجرد رقم تعريفي فريد ومفيهوش أي معلومة تنبؤية. أما الـ 4 أعمدة التانيين دول نتائج بتحصل بعد التوظيف (Post-Placement)؛ "
            "يعني الطالب اللي متوظفش مرتبه 0$ ومجاله 'Not Placed'. عمود المرتب لوحده ارتباطه 0.9499 مع النتيجة، ولو سبناه الموديل بيجيب 100% بالغش (Data Leakage) ويفشل في الواقع قبل التوظيف."
        ),
        "evidence": "With leakage: 100.00% DT accuracy · Without leakage: 81.51% honest accuracy",
    },
    {
        "id": "feature_selection",
        "category": "Data & Features",
        "q_en": "Why use only 2 features (Employability_Score & Interview_Score) instead of all 23 pre-placement columns?",
        "q_ar": "ليه اخترنا ميزتين بس (Employability_Score و Interview_Score) ومستخدمناش كل الـ 23 عمود الباقيين؟",
        "a_en": (
            "Correlation analysis against Placement_Status showed Employability_Score (r = 0.4727) and Interview_Score (r = 0.4024) are top pre-placement predictors, "
            "while Employability_Score already strongly aggregates Programming_Skill (r = 0.81), Resume_Score (r = 0.79), Internships (r = 0.79), and Projects_Completed (r = 0.75). "
            "Empirically, training on all 23 clean features (35 encoded columns) achieved 81.47% (DT) to 81.49% (Random Forest), whereas our 2-feature model achieved 81.51% with lower variance, no multicollinearity, and clear 2D boundary visualization."
        ),
        "a_ar": (
            "تحليل الارتباط أثبت إن Employability_Score (0.47) و Interview_Score (0.40) من أقوى المؤشرات قبل التوظيف، وكمان Employability_Score أصلاً بيعكس المهارات البرمجية والـ Resume والـ Internships بارتباط ~0.80. "
            "الأهم إننا لما جربنا كل الـ 23 عمود (35 عمود بعد الترميز) الدقة كانت 81.47%–81.49%، بينما الميزتين بس حققوا 81.51% ببساطة أعلى ومن غير تعقيد أو Multicollinearity."
        ),
        "evidence": "2 features DT: 81.51% · 35 encoded features DT: 81.47% · RF(max_depth=8): 81.49%",
    },
    {
        "id": "max_depth",
        "category": "Algorithms & Hyperparameters",
        "q_en": "Why did you set max_depth=3 in the Decision Tree Classifier?",
        "q_ar": "اشمعنى حددنا max_depth=3 في موديل الـ Decision Tree؟",
        "a_en": (
            "To prevent overfitting and keep the decision rules transparent for academic and career-counseling review. "
            "At depth 3, the tree achieves 81.51% test accuracy on 10,000 unseen students using clean thresholds like Employability_Score <= 199.975 and Interview_Score <= 54.5. "
            "Increasing depth (e.g., max_depth=6 on full features) slightly lowered test accuracy to 81.31%, confirming shallow depth generalizes better."
        ),
        "a_ar": (
            "علشان نمنع الـ Overfitting ونخلي قواعد الشجرة واضحة ومفهومة للدكتور أو للمرشد الأكاديمي. "
            "عند عمق 3، الشجرة حققت 81.51% على 10,000 طالب اختبار بقواعد واضحة (زي Employability <= 199.98)، بينما زيادة العمق لـ 6 قللت دقة الاختبار لـ 81.31%."
        ),
        "evidence": "Depth 3 Test Acc: 81.51% · Depth 6 (all features) Test Acc: 81.31%",
    },
    {
        "id": "scaling",
        "category": "Algorithms & Hyperparameters",
        "q_en": "Why apply StandardScaler in the Neural Network and K-Means, but not in Decision Tree or GaussianNB?",
        "q_ar": "ليه استخدمنا StandardScaler في الـ Neural Network والـ K-Means ومستخدمناهوش في الـ Decision Tree و GaussianNB؟",
        "a_en": (
            "Employability_Score spans 82.3 to 279.05 while Interview_Score spans 17 to 100. "
            "K-Means relies on Euclidean distance and Neural Networks rely on gradient descent (Adam), so unscaled features cause the larger-magnitude feature to dominate distances and slow gradient convergence. "
            "Decision Trees split one feature threshold at a time (scale-invariant), and GaussianNB fits each feature's mean and variance independently."
        ),
        "a_ar": (
            "مدى Employability_Score من 82 لـ 279 بينما Interview_Score من 17 لـ 100. "
            "الـ K-Means بيحسب مسافات إقليدية والـ Neural Network بتشتغل بالـ Gradient Descent، فلو مفيش Scaling العمود الأكبر هيسيطر على المسافات والتدريب هيبقى أبطأ. "
            "أما الـ Decision Tree بيقسم على عتبة واحدة لكل عمود فمش بيتأثر بالمقياس، والـ Naive Bayes بيحسب متوسط وتباين كل ميزة لوحدها."
        ),
        "evidence": "Employability range [82.3, 279.05] · Interview range [17, 100]",
    },
    {
        "id": "imbalance",
        "category": "Evaluation & Trade-offs",
        "q_en": "Why does Gaussian Naive Bayes have 80.0% accuracy vs 81.51% for Decision Tree, yet higher recall on Not Placed?",
        "q_ar": "ليه Gaussian Naive Bayes دقته 80% أقل من الـ Decision Tree (81.51%)، لكنه أفضل في اكتشاف الطلبة اللي مش هتتوظف (Class 0 Recall)؟",
        "a_en": (
            "Because the dataset is imbalanced: 77.61% Placed (7,761 test) vs 22.39% Not Placed (2,239 test). "
            "Decision Tree prioritizes overall accuracy (81.51%) with 95% Placed recall and 34% Not-Placed recall. "
            "GaussianNB models class likelihoods via Gaussian tails, catching 47% of Not-Placed students (1,047 vs 762) and achieving higher Macro F1 (0.69 vs 0.67) — making it valuable when identifying at-risk students matters more than raw accuracy."
        ),
        "a_ar": (
            "بسبب عدم توازن الفئات (Class Imbalance): 77.6% متوظفين مقابل 22.4% غير متوظفين. "
            "الـ Decision Tree بيركز على الدقة الكلية (81.51%) وبيكشف 95% من المتوظفين لكن 34% بس من غير المتوظفين. "
            "أما GaussianNB بيكتشف 47% من غير المتوظفين (1,047 حالة مقابل 762) وبيحقق Macro F1 أعلى (0.69 مقابل 0.67)، وده مهم لو هدفنا إنذار الطلبة المعرضين لعدم التوظيف."
        ),
        "evidence": "Class 0 Recall: GaussianNB 47% (Macro F1 0.69) vs DT 34% (Macro F1 0.67)",
    },
    {
        "id": "neural_net",
        "category": "Algorithms & Hyperparameters",
        "q_en": "Why use a 2 -> 16 -> 8 -> 2 Neural Network with 5 epochs, and how do we know it didn't overfit?",
        "q_ar": "ليه استخدمنا شبكة عصبية بمعمارية (2 -> 16 -> 8 -> 2) و 5 Epochs، وإزاي نتأكد إنها معملتش Overfitting؟",
        "a_en": (
            "With only 2 input features, a compact MLP (16 then 8 ReLU units, CrossEntropyLoss, Adam lr=0.001, batch=64) provides enough non-linear capacity to carve smooth decision boundaries without memorizing noise. "
            "Across all 5 epochs, train accuracy stayed at ~82.1% and test accuracy held steady at 81.19%–81.25% (a <1% generalization gap), proving clean convergence without overfitting."
        ),
        "a_ar": (
            "لأن عندنا ميزتين بس، شبكة خفيفة (طبقتين مخفيتين 16 ثم 8 نيرون بدالة ReLU و Adam lr=0.001) كافية لتعلم حدود غير خطية ناعمة من غير ما تحفظ الداتا. "
            "على مدار الـ 5 Epochs، دقة التدريب (~82.1%) قريبة جداً من دقة الاختبار (81.2%–81.4%)، والفارق أقل من 1% مما يثبت عدم وجود Overfitting."
        ),
        "evidence": "Notebook PyTorch: Train 82.05% vs Test 81.21% · GUI MLP: Train 82.11% vs Test 81.19%",
    },
    {
        "id": "linear_reg",
        "category": "Evaluation & Trade-offs",
        "q_en": "Why filter Linear Regression to Placement_Status == 1, and why is R² equal to 0.126?",
        "q_ar": "ليه عملنا فلترة على المتوظفين بس في الـ Linear Regression، وليه قيمة R² = 0.126 تعتبر قليلة نسبياً؟",
        "a_en": (
            "All 10,960 Not Placed students have Starting_Salary_USD = $0. Including them mixes binary placement status with continuous compensation and pulls the line downward artificially. "
            "Among the 39,040 placed students, Resume_Score shows a positive linear trend (+$980.89 per score point). R² is 0.126 (MAE $10,688) because Resume_Score saturates at a ceiling of 100 (median = 100) while salaries span $70k–$110k across companies — even 6 pre-placement features only reach R² = 0.1319."
        ),
        "a_ar": (
            "لأن الـ 10,960 طالب غير المتوظفين مرتبهم 0$، فلو دخلناهم في الانحدار الخطي هيبوظوا الميل ويشوهوا العلاقة. "
            "بين الـ 39,040 طالب المتوظف، كل نقطة زيادة في Resume Score بترتبط بزيادة ~$981 في المرتب. "
            "وقيمة R² = 0.126 طبيعية هنا لأن معظم الطلبة المتوظفين واصلين للحد الأقصى (Resume Score = 100) بينما المرتب نفسه بيتراوح بين 70k و 110k حسب الشركة والسوق — وحتى لو ضفنا 6 ميزات قبل التوظيف، R² بتوصل 0.1319 فقط."
        ),
        "evidence": "Slope: +$980.89/pt · Univariate R²: 0.1260 · 6-feature R²: 0.1319",
    },
    {
        "id": "kmeans",
        "category": "Algorithms & Hyperparameters",
        "q_en": "How was K=2 chosen in K-Means, and what did the unsupervised clusters discover?",
        "q_ar": "إزاي اخترنا K=2 في الـ K-Means، وإيه اللي الكلاسترينج اكتشفه من غير ما يشوف النتيجة؟",
        "a_en": (
            "The Elbow Method across K=1..10 showed WCSS dropping sharply by 59.9% from 100,000 (K=1) to 40,096 (K=2) before flattening. "
            "Remarkably, without ever seeing Placement_Status labels, Cluster 0 (30,727 students; center 230.57 Employability, 85.19 Interview) achieved an actual placement rate of 90.85% ($81,752 avg salary), "
            "while Cluster 1 (19,273 students; center 187.65 Employability, 65.33 Interview) achieved 57.71% placement ($48,639 avg salary)."
        ),
        "a_ar": (
            "منحنى Elbow Method أظهر أكبر انكسار عند K=2 حيث انخفض الـ WCSS بنسبة 59.9% (من 100,000 إلى 40,096). "
            "والاكتشاف المهم إن الكلاسترينج من غير ما يشوف عمود التوظيف قسم الطلبة لمجموعتين: مجموعة 0 (30,727 طالب) نسبة توظيفهم الفعلية 90.85%، ومجموعة 1 (19,273 طالب) نسبة توظيفهم 57.71% بس."
        ),
        "evidence": "Cluster 0: 90.85% Placed (n=30,727) · Cluster 1: 57.71% Placed (n=19,273)",
    },
    {
        "id": "outliers",
        "category": "Data & Features",
        "q_en": "You detected 29 outliers in Certifications (> 6). Why didn't you delete them?",
        "q_ar": "احنا طلعنا 29 قيمة شاذة (Outliers) في عمود Certifications (> 6)، ليه ممسحناهمش؟",
        "a_en": (
            "The boxplot and IQR rule (Q1=1, Q3=3, upper whisker=6) flagged 29 students with 7 or 8 certifications (0.058% of 50,000 rows). "
            "Outliers should only be dropped if they are measurement/entry errors. Earning 7–8 professional certifications is completely plausible for motivated students, so keeping them maintains real domain distribution integrity."
        ),
        "a_ar": (
            "الـ Boxplot وحد الـ IQR (أكبر من 6) أظهر 29 طالب فقط معاهم 7 أو 8 شهادات (0.058% من الداتا). "
            "القيم الشاذة بنمسحها فقط لو كانت أخطاء إدخال غير منطقية، لكن حصول طالب مجتهد على 7 أو 8 شهادات شيء واقعي ومفيد نحافظ عليه."
        ),
        "evidence": "29 rows with 7–8 certifications out of 50,000 (0.058%)",
    },
    {
        "id": "major_cgpa",
        "category": "Data & Features",
        "q_en": "What is the biggest actionable EDA finding about Majors and CGPA?",
        "q_ar": "إيه أهم استنتاج عملي طلعنا بيه من تحليل البيانات (EDA) بخصوص التخصص والمعدل التراكمي (CGPA)؟",
        "a_en": (
            "Mean CGPA is virtually identical (~3.10–3.11) across all 8 majors, yet placement rates span from 86.6% (Artificial Intelligence) and 86.2% (Software Engineering) down to 59.1% (Business Analytics) and 60.2% (Electrical Engineering). "
            "Why? Average Employability_Score tracks the exact gap (226.6 vs 189.9). CGPA alone correlates modestly with placement (r = 0.27), whereas practical employability, resume quality (0.43), interviews (0.40), and internships (0.39) drive hiring."
        ),
        "a_ar": (
            "المعدل التراكمي CGPA متقارب جداً (~3.10) في كل التخصصات الـ 8، ومع ذلك نسبة التوظيف بتوصل 86.6% في الذكاء الاصطناعي و 86.2% في هندسة البرمجيات مقارنة بـ 59.1% في تحليلات الأعمال! "
            "السبب هو فارق الـ Employability_Score (226.6 مقابل 189.9)، وده بيثبت إن المهارات العملية والـ Resume والمقابلات والتدريب أهم من الـ CGPA لوحده (r=0.27)."
        ),
        "evidence": "AI 86.6% vs Business Analytics 59.1% despite identical 3.10 CGPA",
    },
    {
        "id": "cell0_future",
        "category": "Limitations & Next Steps",
        "q_en": "Why were LogisticRegression, SVC, and RandomForest imported in Cell 0, and what are future improvements?",
        "q_ar": "ليه في Cell 0 مكتوب LogisticRegression و SVC و RandomForest، وإيه خطوات التطوير المستقبلية؟",
        "a_en": (
            "Cell 0 initialized our candidate scikit-learn toolkit before narrowing the notebook to Decision Tree (interpretability), GaussianNB (probabilistic baseline), PyTorch MLP (deep learning), Linear Regression, and K-Means. "
            "We benchmarked Logistic Regression (81.50%) and Random Forest (81.49% on all 23 features), confirming ~81.5% is the Bayes-optimal accuracy ceiling of the pre-placement features. "
            "Future improvements: class-weighted loss or SMOTE to lift Not-Placed recall above 47%, and SHAP feature attribution on multi-feature ensembles."
        ),
        "a_ar": (
            "في Cell 0 جهزنا مكتبات المقارنة الأساسية قبل ما نركز في النوتبوك على الشجرة (للتفسير) و Naive Bayes والشبكة العصبية والانحدار و K-Means. "
            "اختبرنا كمان Logistic Regression (81.50%) و Random Forest (81.49%)، والنتيجة أكدت إن سقف الدقة الطبيعي للميزات المتاحة قبل التوظيف هو ~81.5%. "
            "للتطوير المستقبلي: استخدام Class Weights أو SMOTE لرفع حساسية اكتشاف الطلبة المحتاجين دعم."
        ),
        "evidence": "LogReg (2-feat): 81.50% · DT (depth 3): 81.51% · MLP: 81.21%",
    },
]
