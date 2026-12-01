<script lang="ts">
	import Navbar from '../components/navbar.svelte';
	import Intro from '../components/intro.svelte';
	import Projects from '../components/projects.svelte';
	import Contact from '../components/contact.svelte';
	import StarShower from '../components/star-shower.svelte';
</script>

<svelte:head>
  <title>Thiago Amendola</title>
</svelte:head>

<div class="relative flex min-h-screen flex-col">
	<main class="relative z-10 flex-1 bg-projects-bg">
		<div class="shrink-0 pb-20">
			<Navbar />
		</div>
		<StarShower />
		<div class="wrapper-content">
			<Intro />
		</div>
	
		<div class="wrapper-content">
			<Projects />
		</div>
	</main>

	<footer class="wrapper-content shrink-0">
		<Contact />
	</footer>
</div>

<style>
</style>
