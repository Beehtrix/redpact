import type { Meta, StoryObj } from "@storybook/react-vite";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableCaption } from "@/components/ui/table";
import { Badge } from "./badge";
const meta = { title: "UI/Table", component: Table, tags: ["autodocs"], parameters: { layout: "centered" } } satisfies Meta<typeof Table>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Runs: Story = {
  render: () => (
    <Table>
      <TableCaption>Latest test run</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Check</TableHead>
          <TableHead>Result</TableHead>
          <TableHead className="text-right">Duration</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>Unit</TableCell>
          <TableCell>
            <Badge variant="secondary">Passed</Badge>
          </TableCell>
          <TableCell className="text-right">8.42 s</TableCell>
        </TableRow>
        <TableRow>
          <TableCell>Web</TableCell>
          <TableCell>
            <Badge variant="destructive">Failed</Badge>
          </TableCell>
          <TableCell className="text-right">3.92 s</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  ),
};
