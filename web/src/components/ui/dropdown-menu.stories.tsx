import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuCheckboxItem,
} from "@/components/ui/dropdown-menu";
import { useState } from "react";
import { Button } from "./button";
function ColumnsMenu() {
  const [author, setAuthor] = useState(true);
  const [duration, setDuration] = useState(false);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">Columns</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuGroup>
          <DropdownMenuLabel>Visible columns</DropdownMenuLabel>
          <DropdownMenuCheckboxItem checked={author} onCheckedChange={setAuthor}>
            Author
          </DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem checked={duration} onCheckedChange={setDuration}>
            Duration
          </DropdownMenuCheckboxItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
const meta = { title: "UI/Dropdown Menu", component: DropdownMenu, tags: ["autodocs"], parameters: { layout: "centered" } } satisfies Meta<
  typeof DropdownMenu
>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Columns: Story = { render: () => <ColumnsMenu /> };
