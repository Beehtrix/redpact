import type { Meta, StoryObj } from "@storybook/react-vite";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

const meta = {
  title: "UI/Tabs",
  component: Tabs,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
  render: (args) => (
    <Tabs {...args}>
      <TabsList aria-label="Review">
        <TabsTrigger value="tests">Tests</TabsTrigger>
        <TabsTrigger value="history">Commits</TabsTrigger>
      </TabsList>
      <TabsContent value="tests">4 checks passed</TabsContent>
      <TabsContent value="history">2 commits</TabsContent>
    </Tabs>
  ),
} satisfies Meta<typeof Tabs>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = { args: { defaultValue: "tests" } };
export const Vertical: Story = { args: { defaultValue: "history", orientation: "vertical" } };
