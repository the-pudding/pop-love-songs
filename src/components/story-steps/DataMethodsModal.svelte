<script>
	import Modal from "../helpers/Modal.svelte";
	import copy from "$data/copy.js";

	import DownloadDataLink from "./DownloadDataLink.svelte";

	const { dataMethods } = copy;

	export let showModal = false; // boolean
</script>

<Modal bind:showModal>
	<h1 slot="header">Data Methods</h1>

	{#each dataMethods as { title, paragraphs }}
		<details>
			<summary>
				<h2>{title}</h2>
			</summary>
			{#each paragraphs as paragraph}
				{#if paragraph.endsWith(".png")}
					<img
						src={`assets/images/${paragraph}`}
						alt={"A grid of our seven love song types. Rows: you love them, and they might love you, do love you back, or don’t love you. Columns: classic love songs (Pursuit, Serenade, Heartache) and a more expansive view of love (Sexual Confidence, Love Song for the Self, It’s Complicated, Good Riddance)."}
					/>
				{:else if paragraph.startsWith(copy.dataDownloadButtonFlag)}
					<DownloadDataLink>
						{@html paragraph.replace(copy.dataDownloadButtonFlag, "").trim()}
					</DownloadDataLink>
				{:else if /^<(h3|ol)>/.test(paragraph)}
					{@html paragraph}
				{:else}
					<p>{@html paragraph}</p>
				{/if}
			{/each}
		</details>
	{/each}
</Modal>

<style>
	* {
		text-shadow: none;
	}

	h1 {
		font-size: 35px;
	}

	details {
		margin-top: 12px;
	}

	summary {
		cursor: pointer;
	}

	h2 {
		display: inline;
		font-size: 24px;
	}

	p {
		font-size: 16px;
	}

	details :global(h3) {
		margin: 20px 0 4px;
		font-size: 18px;
		font-weight: bold;
	}

	details :global(ol) {
		margin: 12px 0;
		padding-left: 24px;
		list-style: decimal;
		font-size: 16px;
	}

	details :global(li) {
		margin-bottom: 8px;
	}

	h2 + p {
		margin-top: 4px;
	}
</style>
