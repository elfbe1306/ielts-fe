import { HocuspocusProvider } from "@hocuspocus/provider";
import { useEffect, useState } from "react";

const COLLAB_URL = process.env.NEXT_PUBLIC_COLLAB_URL ?? "ws://localhost:1234";

type Presence = {
    assignmentId: string;
    userIds: string[];
};

export function useAssignmentPresence(assignmentId: string, userId: string | undefined): string[] {
    const [presence, setPresence] = useState<Presence | null>(null);

    useEffect(() => {
        if (!userId) return;

        const provider = new HocuspocusProvider({
            url: COLLAB_URL,
            name: `assignment-presence:${assignmentId}`,
            onAwarenessChange: ({ states }) => {
                const userIds = new Set<string>();

                for (const state of states) {
                    const id = state.user?.id;
                    if (typeof id === "string") {
                        userIds.add(id);
                    }
                }

                setPresence({ assignmentId, userIds: [...userIds] });
            },
        });

        provider.setAwarenessField("user", { id: userId });

        return () => provider.destroy();
    }, [assignmentId, userId]);

    if (presence && presence.assignmentId === assignmentId) {
        return presence.userIds;
    } else {
        return [];
    }
}