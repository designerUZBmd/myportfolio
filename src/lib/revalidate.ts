/** Admin paneldan saqlangandan keyin saytning keshini yangilaydi */
export async function triggerRevalidate() {
  try {
    await fetch("/api/revalidate", { method: "POST" });
  } catch (e) {
    console.warn("Revalidation call failed:", e);
  }
}
