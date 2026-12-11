import fs from "node:fs";
import path from "node:path";
import { createDefaultData } from "./constants.js";

export function getDataFilePath() {
	return (
		process.env.SEAT_BOOKER_DATA_FILE ||
		path.join(process.cwd(), "data", "seat-booker.json")
	);
}

export async function getDb() {
	const filePath = getDataFilePath();
	fs.mkdirSync(path.dirname(filePath), { recursive: true });

	if (!fs.existsSync(filePath)) {
		fs.writeFileSync(
			filePath,
			JSON.stringify(createDefaultData(), null, 2),
			"utf-8",
		);
	}

	const db = {
		data: JSON.parse(fs.readFileSync(filePath, "utf-8")),
		async read() {
			db.data = JSON.parse(fs.readFileSync(filePath, "utf-8"));
		},
		async write() {
			const tmpPath = `${filePath}.tmp`;
			fs.writeFileSync(
				tmpPath,
				JSON.stringify(db.data, null, 2),
				"utf-8",
			);
			fs.renameSync(tmpPath, filePath);
		},
	};

	return db;
}
