import { Tabs, TabsList, TabsPanel, TabsTab } from "@compose/ui/components/tabs";

const VIEWS = {
  Overview: "Three people are working on this project.",
  Activity: "Ada renamed the project this morning.",
  Settings: "Only owners can change the project’s name.",
};

export default function TabsDemo() {
  return (
    <Tabs className="w-full max-w-96" defaultValue="Overview">
      <TabsList>
        {Object.keys(VIEWS).map((view) => (
          <TabsTab key={view} value={view}>
            {view}
          </TabsTab>
        ))}
      </TabsList>
      {Object.entries(VIEWS).map(([view, text]) => (
        <TabsPanel className="pt-4 text-meta text-muted-foreground" key={view} value={view}>
          {text}
        </TabsPanel>
      ))}
    </Tabs>
  );
}
