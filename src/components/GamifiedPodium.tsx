import React from 'react';
import { Award, Flame, Medal, Timer, Trophy } from 'lucide-react';
import type { LeaderboardEntry } from '../types/session.ts';
import { BADGE_DEFINITIONS } from '../utils/gamification.ts';

interface GamifiedPodiumProps {
  entries: LeaderboardEntry[];
  currentParticipantId: string;
  fichaCode: string;
}

export const GamifiedPodium: React.FC<GamifiedPodiumProps> = ({
  entries,
  currentParticipantId,
  fichaCode,
}) => {
  const topThree = entries.slice(0, 3);

  return (
    <section className="bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E6ECE8] dark:border-[#223027] pb-4">
        <div className="flex items-center gap-2.5">
          <Trophy className="w-5 h-5 text-[#D97706] dark:text-[#FBBF24] shrink-0" />
          <div>
            <h2 className="text-lg font-bold text-[#0F1A14] dark:text-[#EDF2EE]">
              Podio en Vivo · Ficha {fichaCode}
            </h2>
            <p className="text-xs text-[#54645B] dark:text-[#A6B5AC]">
              Clasificación en tiempo real según aciertos, bonificación por velocidad y racha
              consecutiva.
            </p>
          </div>
        </div>
        <span className="text-xs font-mono tabular-nums text-[#54645B] dark:text-[#A6B5AC]">
          {entries.length} {entries.length === 1 ? 'participante' : 'participantes'}
        </span>
      </div>

      {entries.length === 0 ? (
        <div className="py-8 text-center space-y-1.5">
          <Medal className="w-8 h-8 text-[#738279] mx-auto" />
          <p className="text-sm font-medium text-[#2E3B33] dark:text-[#D5E0D9]">
            El podio de la Ficha {fichaCode} está listo
          </p>
          <p className="text-xs text-[#54645B] dark:text-[#A6B5AC]">
            Los puntajes, rachas e insignias aparecerán aquí al instante conforme los aprendices
            completen la evaluación gamificada.
          </p>
        </div>
      ) : (
        <>
          {/* Top 3 Podium */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {topThree.map((entry, idx) => {
              const isMe = entry.participantId === currentParticipantId;
              const rank = idx + 1;
              return (
                <div
                  key={entry.participantId}
                  className={`rounded-xl border p-5 space-y-3 ${
                    isMe
                      ? 'border-[#2A7D00] dark:border-[#57D121] bg-[#F3F9F0] dark:bg-[#172816]'
                      : rank === 1
                      ? 'border-[#D97706]/50 dark:border-[#FBBF24]/40 bg-[#FFFDF7] dark:bg-[#1E1B11]'
                      : 'border-[#DCE3DE] dark:border-[#26352C] bg-[#FAFBF9] dark:bg-[#0E1712]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-bold text-[#0F1A14] dark:text-[#EDF2EE]">
                      Puesto #{rank}
                    </span>
                    <span className="font-mono tabular-nums font-semibold text-[#2A7D00] dark:text-[#57D121]">
                      {entry.totalPoints} pts
                    </span>
                  </div>
                  <div>
                    <p className="text-base font-bold text-[#0F1A14] dark:text-[#EDF2EE] truncate">
                      {entry.displayName}
                      {isMe ? ' (Tú)' : ''}
                    </p>
                    <p className="text-xs text-[#54645B] dark:text-[#A6B5AC] font-mono tabular-nums mt-0.5">
                      {entry.score}/10 aciertos ({entry.percentage}%) · {entry.durationSec}s
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#425249] dark:text-[#B9C7BF] pt-1 border-t border-[#E6ECE8] dark:border-[#223027]">
                    <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                      <Flame className="w-3.5 h-3.5 text-[#D97706] dark:text-[#FBBF24]" />
                      <span>Racha {entry.maxStreak}x</span>
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                      <Award className="w-3.5 h-3.5 text-[#2A7D00] dark:text-[#57D121]" />
                      <span>{entry.badges.length} insignias</span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Full Ranking Table */}
          {entries.length > 3 && (
            <div className="overflow-x-auto border-t border-[#E6ECE8] dark:border-[#223027] pt-3">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="text-xs text-[#54645B] dark:text-[#A6B5AC] border-b border-[#E6ECE8] dark:border-[#223027]">
                    <th className="py-2.5 px-3">#</th>
                    <th className="py-2.5 px-3">Aprendiz</th>
                    <th className="py-2.5 px-3 text-right">Puntos</th>
                    <th className="py-2.5 px-3 text-right">Acierto</th>
                    <th className="py-2.5 px-3 text-right">Racha</th>
                    <th className="py-2.5 px-3 text-right">Tiempo</th>
                    <th className="py-2.5 px-3">Insignias</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6ECE8] dark:divide-[#223027]">
                  {entries.slice(3).map((entry, idx) => {
                    const rank = idx + 4;
                    const isMe = entry.participantId === currentParticipantId;
                    return (
                      <tr
                        key={entry.participantId}
                        className={
                          isMe
                            ? 'bg-[#F3F9F0] dark:bg-[#172816]'
                            : 'hover:bg-[#F7F9F7] dark:hover:bg-[#18241D]'
                        }
                      >
                        <td className="py-2.5 px-3 font-mono tabular-nums text-xs text-[#54645B] dark:text-[#A6B5AC]">
                          {rank}
                        </td>
                        <td className="py-2.5 px-3 font-medium text-[#0F1A14] dark:text-[#EDF2EE]">
                          {entry.displayName}
                          {isMe ? ' (Tú)' : ''}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold text-[#2A7D00] dark:text-[#57D121]">
                          {entry.totalPoints}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums text-xs">
                          {entry.percentage}%
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums text-xs">
                          {entry.maxStreak}x
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums text-xs text-[#54645B] dark:text-[#A6B5AC]">
                          <span className="inline-flex items-center gap-1">
                            <Timer className="w-3 h-3" />
                            {entry.durationSec}s
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-xs text-[#425249] dark:text-[#B9C7BF]">
                          {entry.badges.length > 0
                            ? entry.badges.map((b) => BADGE_DEFINITIONS[b]?.title || b).join(' · ')
                            : '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </section>
  );
};
