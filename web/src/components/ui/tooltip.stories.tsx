import type { Meta, StoryObj } from "@storybook/react-vite";
import { Tooltip, TooltipProvider, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import { Button } from "./button";
import { RefreshCw } from "lucide-react";
const meta = { title: "UI/Tooltip", component: Tooltip, tags: ["autodocs"], parameters: { layout: "centered" } } satisfies Meta<
  typeof Tooltip
>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Shortcut: Story = {
  render: () => (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="outline" size="icon" aria-label="Refresh runs">
            <RefreshCw aria-hidden="true" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Refresh runs</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  ),
};
