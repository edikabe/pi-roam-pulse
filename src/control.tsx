import { IconButton, Stack } from "@earendil-works/elanor-react";
import {
	ArrowDownwardIcon,
	ArrowUpwardIcon,
	ErrorLine,
	RowHeading,
	RowList,
	SwitchRow,
	useAction,
	useMessages,
} from "@earendil-works/pi-roam/v1/web";
import { usePreference } from "@earendil-works/pi-roam/v1/web/preferences";
import styles from "./control.module.css";
import { type Layout, layout, move, ordered, toggle } from "./layout.ts";
import { messages } from "./messages.ts";
import { delay, showEmpty } from "./preference.ts";

const choices = Array.from({ length: 31 }, (_, i) => i);
export function Settings() {
	const { t, locale } = useMessages(messages);
	const [seconds, saveDelay] = usePreference(delay);
	const unit = new Intl.NumberFormat(locale, { style: "unit", unit: "second" });
	const [checked, set] = usePreference(showEmpty);
	const [value, save] = usePreference(layout);
	const action = useAction();
	const update = (next: Layout) => action.run((ctx) => save(next, ctx));
	const order = ordered(value.order);
	return (
		<Stack gap="small">
			<RowHeading>{t("display")}</RowHeading>
			<RowList>
				<SwitchRow
					label={t("empty")}
					checked={checked}
					data={{ "data-pulse-empty": "" }}
					disabled={action.pending}
					onChange={(next) => action.run((ctx) => set(next, ctx))}
				/>
			</RowList>
			<label className={styles.row}>
				{t("delay")}
				<select
					data-pulse-delay=""
					value={seconds}
					disabled={action.pending}
					onChange={(event) => {
						const n = Number(event.currentTarget.value);
						action.run((ctx) => saveDelay(n, ctx));
					}}
				>
					{choices.map((i) => (
						<option key={i} value={i}>
							{i === 0 ? t("immediate") : unit.format(i)}
						</option>
					))}
				</select>
			</label>
			<small>{t("scope")}</small>
			<RowHeading>{t("sections")}</RowHeading>
			<RowList>
				{order.map((status, i) => (
					<div className={styles.row} key={status} data-pulse-setting={status}>
						<SwitchRow
							label={t(status)}
							data={{ "data-pulse-enable": status }}
							checked={value.enabled[status]}
							disabled={action.pending}
							onChange={(on) => update(toggle(value, status, on))}
						/>
						{([-1, 1] as const).map((delta) => (
							<IconButton
								key={delta}
								hierarchy="tertiary"
								density="compact"
								data-pulse-move={delta}
								aria-label={`${t(delta === -1 ? "up" : "down")} : ${t(status)}`}
								disabled={action.pending || i + delta < 0 || i + delta >= order.length}
								onClick={() => update(move(value, status, delta))}
							>
								{delta === -1 ? <ArrowUpwardIcon /> : <ArrowDownwardIcon />}
							</IconButton>
						))}
					</div>
				))}
			</RowList>
			<ErrorLine text={action.error} />
		</Stack>
	);
}
