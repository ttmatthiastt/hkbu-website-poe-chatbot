// backend/rag.js
export async function getAnswerFromRAG(question) {
  const q = (question || '').toLowerCase();

  //  demo
  const KB = [
    {
      keyword: 'faculties',
      answer:
        'HKBU has faculties such as Arts, Science, Business, and more. See: https://www.hkbu.edu.hk/faculties',
    },
    {
      keyword: 'accommodation',
      answer: 'Accommodation info: https://www.hkbu.edu.hk/accommodation',
    },
    {
      keyword: 'student affairs',
      answer: 'Student Affairs: https://www.hkbu.edu.hk/student-affairs',
    },
    {
      keyword: 'facilities',
      answer: 'Campus facilities: https://www.hkbu.edu.hk/facilities',
    },
  ];

  const hit = KB.find((e) => q.includes(e.keyword));
  return hit
    ? hit.answer
    : "Sorry, I don't have that info. Try asking about faculties, accommodation, student affairs, or facilities.";
}