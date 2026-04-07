<template>
  <section class="surface p-8">
    <p class="inline-flex rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700">Slice 3</p>
    <h2 class="mt-4 text-3xl font-black tracking-tight">Browse top desktop CPUs with live backend data</h2>
    <p class="mt-3 max-w-2xl text-slate-600">
      The storefront now includes account authentication, catalog filtering, and product detail pages connected to Nest APIs.
    </p>

    <div class="mt-6 flex flex-wrap gap-3">
      <RouterLink to="/catalog" class="rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white">
        Open Catalog
      </RouterLink>
      <RouterLink to="/login" class="rounded-full border border-slate-300 px-5 py-2 text-sm font-semibold text-slate-700">
        Login or Register
      </RouterLink>
    </div>
  </section>
</template>
