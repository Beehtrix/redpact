import { page, type Story } from "./preview";

export default { ...page, title: "Pages/Onboarding" };

export const NoProjects: Story = {
  args: {
    read: async () => [],
    write: async () => {
      throw new Error("Offline");
    },
  },
};
export const Offline: Story = {
  args: {
    write: NoProjects.args?.write,
    read: async () => {
      throw new Error("Offline");
    },
  },
};
