import { AskMeProvider } from "@/components/AskMeProvider";
import StudioTour from "@/components/tour/StudioTour";
import { corpus } from "@/lib/corpus";

export default function Home() {
  return (
    <AskMeProvider>
      <StudioTour jobs={corpus.careerTimeline} projects={corpus.projects} contact={corpus.contact} />
    </AskMeProvider>
  );
}
