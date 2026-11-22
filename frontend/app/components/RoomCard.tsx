"use client";

import type { UIEvent } from "react";

import { DRAFT_MEMBER_STATUS_LABEL, roleSuffix, type Participant } from "@/lib/participant-status";
import { useScrollReveal } from "@/lib/use-scroll-reveal";
import type { PlannedRoom } from "@/types/breakout";

import PersonPill from "./PersonPill";
import { Card, EditableName, StatusDot } from "./ui";

/**
 * Editable planned-room card. Members come only from draft assignment IDs.
 * Every card is the same height; a longer list scrolls inside it.
 */
export default function RoomCard({
  room,
  participants,
  rooms,
  currentRosterIds,
  rosterKnown,
  canRemove,
  onRename,
  onRemove,
  onAssignParticipant,
  onUnassignParticipant,
  onKeepParticipantInMain,
}: {
  room: PlannedRoom;
  participants: Participant[];
  rooms: PlannedRoom[];
  currentRosterIds: Set<string>;
  rosterKnown: boolean;
  canRemove: boolean;
  onRename: (name: string) => string | null;
  onRemove: () => void;
  onAssignParticipant: (assignment: { participantUUID: string; roomId: string }) => void;
  onUnassignParticipant: (participantUUID: string) => void;
  onKeepParticipantInMain: (participantUUID: string) => void;
}) {
  const scrollReveal = useScrollReveal();

  // An open menu follows its row while the list scrolls.
  function onListScroll(event: UIEvent<HTMLDivElement>) {
    scrollReveal.onScroll();
    for (const menu of event.currentTarget.querySelectorAll<HTMLDetailsElement>("details[open]")) {
      placeOverCard(menu);
    }
  }

  return (
    <Card className="bw-room-card bw-room-card--setup">
      <div className="bw-room-card__header">
        <StatusDot color={room.dot} />

        <EditableName
          value={room.name}
          placeholder={room.name}
          className="bw-room-card__name"
          // A room always has a name; the plan rejects empty and duplicate ones.
          onSave={(next) => onRename(next ?? "")}
        />
        <span className="bw-mono" style={{ fontSize: "var(--bw-fs-meta)", color: "var(--bw-muted-3)" }}>
          {room.participantUUIDs.length}
        </span>
        <details className="bw-room-menu" data-dismissible-menu>
          <summary className="bw-icon-button" aria-label={`Menu for ${room.name}`}>⋮</summary>
          <div className="bw-room-menu__popover">
            <button type="button" disabled={!canRemove} onClick={onRemove}>
              Remove room
            </button>
          </div>
        </details>
      </div>

      <div className="bw-room-card__people" data-scrolling={scrollReveal["data-scrolling"]} onScroll={onListScroll}>
        {participants.map((participant) => {
          const isAvailable = currentRosterIds.has(participant.participantUUID);
          const status = rosterKnown
            ? isAvailable
              ? DRAFT_MEMBER_STATUS_LABEL[participant.status]
              : "unavailable"
            : "roster unverified";

          return (
            <div
              className={`bw-member-row${isAvailable || !rosterKnown ? "" : " bw-member-row--unavailable"}`}
              key={participant.participantUUID}
            >
              {/* Initials only; the full name shows on hover and to screen readers. */}
              <PersonPill
                participantUUID={participant.participantUUID}
                name={participant.displayName}
                className="bw-avatar"
                label={`${participant.displayName}${roleSuffix(participant.role)}`}
              />
              <span className="bw-member-status">{status}</span>
              <MemberMenu
                participant={participant}
                currentRoomId={room.id}
                rooms={rooms}
                onAssignParticipant={onAssignParticipant}
                onUnassignParticipant={onUnassignParticipant}
                onKeepParticipantInMain={onKeepParticipantInMain}
              />
            </div>
          );
        })}

        {participants.length === 0 ? (
          <span style={{ fontSize: "var(--bw-fs-meta)", color: "var(--bw-muted-3)" }}>
            Nobody planned here yet
          </span>
        ) : null}
      </div>

    </Card>
  );
}

function MemberMenu({
  participant,
  currentRoomId,
  rooms,
  onAssignParticipant,
  onUnassignParticipant,
  onKeepParticipantInMain,
}: {
  participant: Participant;
  currentRoomId: string;
  rooms: PlannedRoom[];
  onAssignParticipant: (assignment: { participantUUID: string; roomId: string }) => void;
  onUnassignParticipant: (participantUUID: string) => void;
  onKeepParticipantInMain: (participantUUID: string) => void;
}) {
  const otherRooms = rooms.filter((room) => room.id !== currentRoomId);

  return (
    <details className="bw-member-menu" data-dismissible-menu onToggle={(event) => placeOverCard(event.currentTarget)}>
      <summary
        className="bw-icon-button"
        aria-label={`Placement options for ${participant.displayName}`}
      >
        ⋮
      </summary>
      <div className="bw-member-menu__popover">
        {otherRooms.length > 0 ? (
          <span className="bw-menu-label">Move to room</span>
        ) : null}
        {otherRooms.map((targetRoom) => (
          <button
            type="button"
            key={targetRoom.id}
            onClick={() =>
              onAssignParticipant({
                participantUUID: participant.participantUUID,
                roomId: targetRoom.id,
              })
            }
          >
            {targetRoom.name}
          </button>
        ))}
        <button
          type="button"
          onClick={() => onUnassignParticipant(participant.participantUUID)}
        >
          Unassign
        </button>
        <button
          type="button"
          onClick={() => onKeepParticipantInMain(participant.participantUUID)}
        >
          Keep in main
        </button>
      </div>
    </details>
  );
}

/**
 * The popover is positioned against the card, not the row, so the scrolling list
 * cannot cut it off. It sits under its ⋮ button, on open and as the list scrolls.
 */
function placeOverCard(menu: HTMLDetailsElement) {
  const card = menu.closest(".bw-room-card");
  const button = menu.querySelector("summary");
  const popover = menu.querySelector<HTMLElement>(".bw-member-menu__popover");
  if (!menu.open || !card || !button || !popover) return;
  const cardBox = card.getBoundingClientRect();
  const buttonBox = button.getBoundingClientRect();
  // The card's border is 1px; absolute offsets start inside it.
  popover.style.top = `${buttonBox.bottom - cardBox.top - 1}px`;
  popover.style.right = `${cardBox.right - buttonBox.right - 1}px`;
}
