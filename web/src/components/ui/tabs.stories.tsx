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
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="diff">Diff</TabsTrigger>
        <TabsTrigger value="tests">Tests</TabsTrigger>
      </TabsList>
      <TabsContent value="tests">4 checks passed</TabsContent>
      <TabsContent value="overview">Keep the selected run after refresh</TabsContent>
      <TabsContent value="diff">8 files changed</TabsContent>
    </Tabs>
  ),
} satisfies Meta<typeof Tabs>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = { args: { defaultValue: "overview" } };
export const Vertical: Story = { args: { defaultValue: "diff", orientation: "vertical" } };
