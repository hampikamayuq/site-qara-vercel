// Fontes externas das páginas de serviço (SpecialtyTemplate), por caminho.
// Só entram links já usados e conferidos no blog (article-evidence.ts). Página
// sem entrada não mostra o bloco. A data exibida é a da última atualização
// substantiva do conteúdo (route-dates.ts), não uma data de revisão inventada.
const AAD = "https://www.aad.org/public/diseases";
const GUIDE = "https://www.aad.org/member/clinical-quality/guidelines";
const SBD = "https://www.sbd.org.br";
const SBCD: [string, string] = ["Sociedade Brasileira de Cirurgia Dermatológica", "https://www.sbcd.org.br/"];
const BLUME: [string, string] = ["Blume-Peytavi U, et al. S1 guideline for diagnostic evaluation in androgenetic alopecia. Br J Dermatol. 2011.", "https://pubmed.ncbi.nlm.nih.gov/20795997/"];
const LIPNER: [string, string] = ["Lipner SR, et al. Therapeutic recommendations for onychomycosis: expert consensus. J Drugs Dermatol. 2021.", "https://pubmed.ncbi.nlm.nih.gov/34636509/"];
const MAYEAUX: [string, string] = ["Mayeaux EJ Jr, et al. Ingrown toenail management. Am Fam Physician. 2019.", "https://pubmed.ncbi.nlm.nih.gov/31361106/"];
const COSMETIC: [string, string] = ["American Academy of Dermatology. Cosmetic treatments.", "https://www.aad.org/public/cosmetic"];

export const specialtySources: Record<string, [string, string][]> = {
  "acne": [["American Academy of Dermatology. Acne resource center.", `${AAD}/acne`], ["Sociedade Brasileira de Dermatologia. Acne.", `${SBD}/doencas/acne/`]],
  "avaliacao-de-pintas": [["American Academy of Dermatology. How to check your skin.", `${AAD}/skin-cancer/find/check-skin`], ["Sociedade Brasileira de Dermatologia. Câncer da pele.", `${SBD}/doencas/cancer-da-pele/`], ["American Academy of Dermatology. Melanoma clinical guideline.", `${GUIDE}/melanoma`]],
  "biopsia": [["American Academy of Dermatology. What is a skin biopsy?", `${AAD}/a-z/what-is-skin-biopsy`], ["American Academy of Dermatology. Skin biopsy: wound care.", `${AAD}/a-z/skin-biopsy-wound-care`], SBCD],
  "blefaroplastia": [["American Academy of Ophthalmology. What is blepharoplasty?", "https://www.aao.org/eye-health/treatments/what-is-blepharoplasty"], SBCD, ["Sociedade Brasileira de Cirurgia Plástica", "https://www.cirurgiaplastica.org.br/"]],
  "cancer-de-pele": [["American Academy of Dermatology. Basal cell carcinoma clinical guideline.", `${GUIDE}/bcc`], ["American Academy of Dermatology. Cutaneous squamous cell carcinoma clinical guideline.", `${GUIDE}/scc`], ["American Academy of Dermatology. Melanoma clinical guideline.", `${GUIDE}/melanoma`], ["Sociedade Brasileira de Dermatologia. Câncer da pele.", `${SBD}/doencas/cancer-da-pele/`]],
  "cicatrizes-de-acne": [["American Academy of Dermatology. Acne scars: diagnosis and treatment.", `${AAD}/acne/derm-treat/scars`], ["American Academy of Dermatology. Acne scars: treatment options.", `${AAD}/acne/derm-treat/scars/treatment`]],
  "cirurgia-controle-de-margens": [["American Academy of Dermatology. Basal cell carcinoma clinical guideline.", `${GUIDE}/bcc`], ["American Academy of Dermatology. Cutaneous squamous cell carcinoma clinical guideline.", `${GUIDE}/scc`], SBCD],
  "dermatite-atopica": [["American Academy of Dermatology. Atopic dermatitis clinical guideline.", `${GUIDE}/atopic-dermatitis`], ["American Academy of Dermatology. Atopic dermatitis: overview.", `${AAD}/eczema/types/atopic-dermatitis`]],
  "dermatologia-estetica": [COSMETIC, ["Sociedade Brasileira de Dermatologia.", `${SBD}/`], SBCD],
  "dermatopediatria": [["American Academy of Dermatology. Treating eczema in babies and children.", `${AAD}/eczema/childhood/treating`], ["Krowchuk DP, et al. Clinical practice guideline for the management of infantile hemangiomas. Pediatrics. 2019.", "https://doi.org/10.1542/peds.2018-3475"], ["Sociedade Brasileira de Pediatria.", "https://www.sbp.com.br/"]],
  "doencas-inflamatorias": [["American Academy of Dermatology. Atopic dermatitis: overview.", `${AAD}/eczema/types/atopic-dermatitis`], ["Elmets CA, et al. Joint AAD–NPF guidelines: topical therapy and severity measures. JAAD. 2021.", "https://www.jaad.org/article/S0190-9622(20)32288-X/fulltext"], ["American Academy of Dermatology. Hidradenitis suppurativa: diagnosis and treatment.", `${AAD}/a-z/hidradenitis-suppurativa-treatment`]],
  "hidradenite": [["Alikhan A, et al. North American HS management guidelines, Part I. JAAD. 2019.", "https://www.jaad.org/article/S0190-9622(19)30367-6/fulltext"], ["Alikhan A, et al. North American HS management guidelines, Part II. JAAD. 2019.", "https://www.jaad.org/article/S0190-9622(19)30368-8/fulltext"], ["American Academy of Dermatology. Hidradenitis suppurativa: diagnosis and treatment.", `${AAD}/a-z/hidradenitis-suppurativa-treatment`]],
  "melasma": [["American Academy of Dermatology. Melasma: overview.", `${AAD}/a-z/melasma-overview`], ["American Academy of Dermatology. Melasma: diagnosis and treatment.", `${AAD}/a-z/melasma-treatment`], ["Sociedade Brasileira de Dermatologia. Melasma.", `${SBD}/doencas/melasma/`]],
  "micose-de-unha": [["American Academy of Dermatology. Nail fungus: diagnosis and treatment.", `${AAD}/a-z/nail-fungus-treatment`], LIPNER],
  "preenchimento": [["American Academy of Dermatology. Fillers: overview.", "https://www.aad.org/public/cosmetic/wrinkles/fillers-overview"], ["Sociedade Brasileira de Dermatologia.", `${SBD}/`], SBCD],
  "psoriase": [["Elmets CA, et al. Joint AAD–NPF guidelines: topical therapy and severity measures. JAAD. 2021.", "https://www.jaad.org/article/S0190-9622(20)32288-X/fulltext"], ["Elmets CA, et al. Joint AAD–NPF guidelines: comorbidities. JAAD. 2019.", "https://www.jaad.org/article/S0190-9622(18)33002-0/fulltext"], ["Menter A, et al. Joint AAD–NPF guidelines: systemic nonbiologic therapies. JAAD. 2020.", "https://www.jaad.org/article/S0190-9622(20)30284-X/fulltext"]],
  "queda-de-cabelo": [["American Academy of Dermatology. Hair loss: diagnosis and treatment.", `${AAD}/hair-loss/treatment/diagnosis-treat`], BLUME, ["Khutsishvili N, et al. Trichoscopy as a diagnostic tool in hair and scalp disorders.", "https://pubmed.ncbi.nlm.nih.gov/37950461/"]],
  "rosacea": [["American Academy of Dermatology. Rosacea resource center.", `${AAD}/rosacea`], ["Sociedade Brasileira de Dermatologia. Rosácea.", `${SBD}/doencas/rosacea/`]],
  "toxina-botulinica": [["American Academy of Dermatology. Botulinum toxin therapy: overview.", "https://www.aad.org/public/cosmetic/wrinkles/botulinum-toxin-overview"], ["Sociedade Brasileira de Dermatologia. Toxina botulínica.", `${SBD}/tratamentos/toxina-botulinica/`], SBCD],
  "transplante-capilar": [["International Society of Hair Restoration Surgery.", "https://ishrs.org/"], ["American Academy of Dermatology. Hair loss: diagnosis and treatment.", `${AAD}/hair-loss/treatment/diagnosis-treat`], BLUME],
  "unha-encravada": [MAYEAUX, SBCD],
  "unhas": [["American Academy of Dermatology. Nail fungus: diagnosis and treatment.", `${AAD}/a-z/nail-fungus-treatment`], ["Crowley JJ, et al. Treatment of nail psoriasis: best practice recommendations. 2015.", "https://pubmed.ncbi.nlm.nih.gov/25471223/"], MAYEAUX],
  "vitiligo": [["American Academy of Dermatology. Vitiligo: overview.", `${AAD}/a-z/vitiligo-overview`], ["American Academy of Dermatology. Vitiligo: diagnosis and treatment.", `${AAD}/a-z/vitiligo-treatment`], ["Sociedade Brasileira de Dermatologia. Vitiligo.", `${SBD}/doencas/vitiligo/`]],
};

const MONTHS = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
export const formatPtDate = (iso: string) => { const [y, m, d] = iso.split("-").map(Number); return `${d} de ${MONTHS[m - 1]} de ${y}`; };
