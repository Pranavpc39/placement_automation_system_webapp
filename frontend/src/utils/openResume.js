// Resumes are private, so they are fetched with the signed-in user's token
// and shown from memory rather than linked to directly.
export async function openResume(api, studentId) {
  // Open the tab first: browsers block tabs opened after a wait
  const tab = window.open("", "_blank");
  try {
    const { data } = await api.get(`/api/students/${studentId}/resume`, {
      responseType: "blob",
      timeout: 60000,
    });
    const url = URL.createObjectURL(new Blob([data], { type: "application/pdf" }));
    if (tab) tab.location.href = url;
    else window.location.href = url;
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    return true;
  } catch (err) {
    if (tab) tab.close();
    return false;
  }
}
