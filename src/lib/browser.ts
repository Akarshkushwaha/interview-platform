import toast from "react-hot-toast";

export async function copyText(value: string, done: string) {
  try {
    await navigator.clipboard.writeText(value);
    toast.success(done);
  } catch {
    // Clipboard access can be blocked. Show the text so it can still be copied by hand.
    window.prompt("Copy this:", value);
  }
}
