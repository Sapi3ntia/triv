// A lightweight quiz session: score / streak tracking, reusable by any mode.
export function createSession() {
	const state = $state({ asked: 0, correct: 0, streak: 0, best: 0 });
	return {
		state,
		/** @param {boolean} ok */
		record(ok) {
			state.asked++;
			if (ok) {
				state.correct++;
				state.streak++;
				if (state.streak > state.best) state.best = state.streak;
			} else {
				state.streak = 0;
			}
		},
		reset() {
			state.asked = 0;
			state.correct = 0;
			state.streak = 0;
			state.best = 0;
		}
	};
}
