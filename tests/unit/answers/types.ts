/** One working answer per question id. It gets the same arguments as a candidate's function. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Answers = Record<string, (...args: any[]) => unknown>;

export interface ListNode {
  val: number;
  next: ListNode | null;
}

export interface TreeNode {
  val: number;
  left: TreeNode | null;
  right: TreeNode | null;
}
