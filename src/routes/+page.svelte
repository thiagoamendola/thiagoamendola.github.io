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

<div class="relative">
	<div class="pb-20">
		<Navbar />
	</div>

	<div class="relative z-10 bg-projects-bg">
		<StarShower />
		<div class="wrapper-content">
			<Intro />
		</div>
	
		<div class="wrapper-content">
			<Projects />
		</div>
	</div>

	<div class="wrapper-content">
		<Contact />
	</div>
</div>

<style>
</style>
