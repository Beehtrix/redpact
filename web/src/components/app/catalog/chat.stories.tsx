import { screen } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { ChatPanel } from "../chat-panel";

function Conversation({ mode }: { mode: "requested" | "reply" | "running" | "failed" | "unavailable" }) {
  const [open, setOpen] = useState(true);
  const id = useRef(0);
  return (
    <div className="relative flex h-[min(620px,100dvh)] justify-end">
      {open ? (
        <ChatPanel
          path="checkouts/demo"
          onClose={() => setOpen(false)}
          onSent={() => {}}
          write={async () => {
            if (mode === "failed") {
              throw new Error("Offline");
            }
            return { id: String(++id.current), checkoutId: "demo", state: mode === "running" ? "running" : "finished", session: "demo" };
          }}
          read={async (path) => {
            if (mode === "unavailable") {
              throw new Error("Offline");
            }
            if (path.startsWith("agents?")) {
              return [];
            }
            return [
              {
                kind: "text",
                text:
                  mode === "requested"
                    ? "Change request recorded."
                    : mode === "running"
                      ? "Checking the selected run"
                      : "The selected run is restored after refresh. If it no longer exists, the latest run opens instead.",
              },
            ];
          }}
        />
      ) : (
        <Button variant="outline" onClick={() => setOpen(true)}>
          Open chat
        </Button>
      )}
    </div>
  );
}

const meta = {
  title: "Redpact/Worktree/ChatPanel",
  component: Conversation,
  tags: ["autodocs"],
  args: { mode: "reply" },
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof Conversation>;
export default meta;
type Story = StoryObj<typeof meta>;
const ask: NonNullable<Story["play"]> = async ({ canvas, userEvent }) => {
  await userEvent.click(canvas.getByRole("button", { name: "Suggested questions" }));
  await userEvent.click(await screen.findByRole("menuitem", { name: "Summarize changes" }));
  await userEvent.click(canvas.getByRole("button", { name: "Send message" }));
};
export const Empty: Story = {};
export const ConversationStarted: Story = { play: ask };
export const Replying: Story = { args: { mode: "running" }, play: ask };
export const SendFailed: Story = { args: { mode: "failed" }, play: ask };
export const ReplyUnavailable: Story = { args: { mode: "unavailable" }, play: ask };

export const ChangeRequest: Story = {
  args: { mode: "requested" },
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole("textbox", { name: "Message" }), "Add a test for expired runs.");
    await userEvent.click(canvas.getByRole("button", { name: "Send message" }));
    await canvas.findByText("Change request recorded.");
  },
};
